const { Order, Customer, Product } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');
const sepayController = require('./sepayController');

// @desc    Get all orders with filters and pagination
// @route   GET /api/orders
// @access  Private
exports.getOrders = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    status,
    paymentStatus,
    shippingStatus,
    search,
    startDate,
    endDate,
    assignedTo,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  // Build query
  const query = {};

  // Filters
  if (status) query.status = status;
  if (paymentStatus) query.paymentStatus = paymentStatus;
  if (shippingStatus) query.shippingStatus = shippingStatus;
  if (assignedTo) query.assignedTo = assignedTo;

  // Date range
  if (startDate || endDate) {
    query.orderDate = {};
    if (startDate) query.orderDate.$gte = new Date(startDate);
    if (endDate) query.orderDate.$lte = new Date(endDate);
  }

  // Search
  if (search) {
    query.$or = [
      { orderCode: { $regex: search, $options: 'i' } },
      { 'customerInfo.fullName': { $regex: search, $options: 'i' } },
      { 'customerInfo.phone': { $regex: search, $options: 'i' } },
      { 'customerInfo.email': { $regex: search, $options: 'i' } },
    ];
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Sort
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  // Execute query - không populate customer vì đã có customerInfo (denormalized)
  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('assignedTo', 'fullName email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Order.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('assignedTo', 'fullName email')
    .populate('items.product');

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  res.json({
    success: true,
    data: order,
  });
});

// @desc    Get order by code
// @route   GET /api/orders/code/:orderCode
// @access  Private
exports.getOrderByCode = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderCode: req.params.orderCode })
    .populate('assignedTo', 'fullName email');

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  res.json({
    success: true,
    data: order,
  });
});

// @desc    Create order (from landing page)
// @route   POST /api/orders
// @access  Public (with optional auth)
exports.createOrder = asyncHandler(async (req, res) => {
  const {
    customerInfo,
    items,
    shippingAddress,
    paymentMethod,
    customerNotes,
    utm,
    childLevel,
    voucherCode, // Nhận thêm voucherCode
  } = req.body;

  // Validate required fields
  if (!customerInfo || !customerInfo.fullName || !customerInfo.phone) {
    return res.status(400).json({
      success: false,
      message: 'Thông tin khách hàng là bắt buộc',
    });
  }

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Đơn hàng phải có ít nhất 1 sản phẩm',
    });
  }

  // Find or create customer
  let customer = await Customer.findOne({ phone: customerInfo.phone });
  
  if (!customer) {
    customer = await Customer.create({
      fullName: customerInfo.fullName,
      email: customerInfo.email,
      phone: customerInfo.phone,
      childLevel,
    });
  }

  // Add address to customer if new (chỉ lưu fullAddress)
  if (shippingAddress && shippingAddress.fullAddress) {
    const addressExists = customer.addresses.some(
      addr => addr.fullAddress === shippingAddress.fullAddress
    );
    if (!addressExists) {
      customer.addresses.push({ fullAddress: shippingAddress.fullAddress });
      await customer.save();
    }
  }

  // Generate order code
  const orderCode = await Order.generateOrderCode();

  // Process items - calculate subtotals
  const processedItems = items.map(item => ({
    ...item,
    subtotal: item.price * item.quantity,
  }));

  // Tạo order object khởi tạo
  const orderData = {
    orderCode,
    customer: customer._id,
    customerInfo: {
      fullName: customerInfo.fullName,
      email: customerInfo.email,
      phone: customerInfo.phone,
    },
    items: processedItems,
    shippingAddress: shippingAddress ? { fullAddress: shippingAddress.fullAddress || '' } : undefined,
    paymentMethod: paymentMethod || 'BANK',
    customerNotes: customerNotes || '',
    utm: utm || {},
    childLevel: childLevel || '',
    orderDate: new Date(),
  };

  // Tính tạm tính để check voucher
  const tempTotalAmount = processedItems.reduce(
    (acc, item) => acc + (item.price * item.quantity),
    0
  );
  
  // Xử lý Voucher nếu có
  let appliedVoucher = null;
  if (voucherCode) {
    const Voucher = require('../models/Voucher'); // Lazy load Model
    const voucher = await Voucher.findOne({ 
      code: voucherCode.toUpperCase(), 
      isActive: true 
    });

    if (voucher) {
      const validation = voucher.isValid(tempTotalAmount);
      if (validation.valid) {
        // ATOMIC UPDATE: Chỉ cập nhật nếu voucher vẫn còn hiệu lực và chưa hết lượt
        // Điều này ngăn chặn Race Condition (nhiều người cùng dùng mã cuối cùng)
        const updatedVoucher = await Voucher.findOneAndUpdate(
          { 
            _id: voucher._id,
            isActive: true,
            $or: [
              { usageLimit: null }, // Không giới hạn
              { $expr: { $lt: ["$usedCount", "$usageLimit"] } } // Hoặc chưa hết lượt
            ]
          },
          { $inc: { usedCount: 1 } },
          { new: true }
        );

        if (updatedVoucher) {
          // Chỉ khi update thành công (tức là không bị race condition), mới tính discount
          const discountVal = voucher.calculateDiscount(tempTotalAmount);
          
          orderData.discountAmount = discountVal;
          orderData.voucherCode = voucher.code;
          
          appliedVoucher = updatedVoucher;
        } else {
           // Nếu update thất bại (do hết lượt ngay tích tắc đó)
           // Ta có thể chọn throw error hoặc tiếp tục tạo đơn mà không có discount.
           // Tốt nhất là không discount để tránh lỗ.
           console.warn(`Voucher ${voucherCode} race condition check failed.`);
        }
      }
    }
  }

  // Create order - Mongoose hook pre('save') sẽ tự tính lại finalAmount dựa trên items và discountAmount
  const order = await Order.create(orderData);

  // Update customer stats
  await customer.updateStats();

  // BACKUP: Lưu vào Google Sheet (Fire and forget, không await)
  const { appendOrderToSheet } = require('../services/googleSheetService');
  appendOrderToSheet(order).catch(err => console.error('Google Sheet Backup Error:', err));

  // Tạo response data
  const responseData = {
    orderCode: order.orderCode,
    orderId: order._id,
    totalAmount: order.totalAmount,
    finalAmount: order.finalAmount,
    discountAmount: order.discountAmount,
    voucherCode: order.voucherCode,
  };

  // Nếu phương thức thanh toán là BANK, thêm thông tin QR SePay
  if (order.paymentMethod === 'BANK') {
    const paymentData = sepayController.generatePaymentData(order.orderCode, order.finalAmount);
    responseData.paymentData = paymentData;
  }

  res.status(201).json({
    success: true,
    message: 'Đặt hàng thành công',
    data: responseData,
  });
});

// @desc    Update order
// @route   PUT /api/orders/:id
// @access  Private
exports.updateOrder = asyncHandler(async (req, res) => {
  const {
    status,
    paymentStatus,
    paymentCode,
    paymentTime,
    shippingStatus,
    shippingAddress,
    assignedTo,
    discountAmount,
    shippingFee,
  } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  // Update fields
  if (status) order.status = status;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  if (paymentCode) order.paymentCode = paymentCode;
  if (paymentTime) order.paymentTime = new Date(paymentTime);
  if (shippingStatus) order.shippingStatus = shippingStatus;
  if (shippingAddress) order.shippingAddress = shippingAddress;
  if (assignedTo) {
    order.assignedTo = assignedTo;
    // Also store email for quick reference
    const User = require('../models/User');
    const user = await User.findById(assignedTo);
    if (user) order.assignedToEmail = user.email;
  }
  if (discountAmount !== undefined) order.discountAmount = discountAmount;
  if (shippingFee !== undefined) order.shippingFee = shippingFee;

  await order.save();

  // Update customer stats if payment successful
  if (paymentStatus === 'success') {
    const customer = await Customer.findById(order.customer);
    if (customer) await customer.updateStats();
  }

  res.json({
    success: true,
    message: 'Cập nhật đơn hàng thành công',
    data: order,
  });
});

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  await order.updateStatus(status);

  res.json({
    success: true,
    message: 'Cập nhật trạng thái thành công',
    data: order,
  });
});

// @desc    Bulk update orders
// @route   PATCH /api/orders/bulk
// @access  Private
exports.bulkUpdateOrders = asyncHandler(async (req, res) => {
  const { orderIds, updates } = req.body;

  if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Danh sách đơn hàng không hợp lệ',
    });
  }

  const result = await Order.updateMany(
    { _id: { $in: orderIds } },
    { $set: updates }
  );

  res.json({
    success: true,
    message: `Đã cập nhật ${result.modifiedCount} đơn hàng`,
    data: { modifiedCount: result.modifiedCount },
  });
});

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private (Admin only)
exports.deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  await order.deleteOne();

  res.json({
    success: true,
    message: 'Đã xóa đơn hàng',
  });
});

// @desc    Get order statistics
// @route   GET /api/orders/stats
// @access  Private
exports.getOrderStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const dateFilter = {};
  if (startDate) dateFilter.$gte = new Date(startDate);
  if (endDate) dateFilter.$lte = new Date(endDate);

  const matchStage = Object.keys(dateFilter).length > 0 
    ? { orderDate: dateFilter } 
    : {};

  const [
    totalOrders,
    statusStats,
    paymentStats,
    revenueStats,
    dailyStats,
  ] = await Promise.all([
    // Total orders count
    Order.countDocuments(matchStage),
    
    // Orders by status
    Order.aggregate([
      { $match: matchStage },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    
    // Orders by payment status
    Order.aggregate([
      { $match: matchStage },
      { $group: { _id: '$paymentStatus', count: { $sum: 1 } } },
    ]),
    
    // Revenue stats
    Order.aggregate([
      { $match: { ...matchStage, paymentStatus: 'success' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$finalAmount' },
          avgOrderValue: { $avg: '$finalAmount' },
          totalOrders: { $sum: 1 },
        },
      },
    ]),
    
    // Daily orders (last 30 days)
    Order.aggregate([
      {
        $match: {
          orderDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$orderDate' } },
          count: { $sum: 1 },
          revenue: { $sum: '$finalAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalOrders,
      statusStats: statusStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      paymentStats: paymentStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      revenue: revenueStats[0] || { totalRevenue: 0, avgOrderValue: 0, totalOrders: 0 },
      dailyStats,
    },
  });
});

// @desc    Confirm payment
// @route   POST /api/orders/:id/confirm-payment
// @access  Private
exports.confirmPayment = asyncHandler(async (req, res) => {
  const { paymentCode, paymentTime } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  order.paymentStatus = 'success';
  order.paymentCode = paymentCode || '';
  order.paymentTime = paymentTime ? new Date(paymentTime) : new Date();

  // Auto update order status if still open
  if (order.status === 'open') {
    order.status = 'confirmed';
    order.confirmedAt = new Date();
  }

  await order.save();

  // Update customer stats
  const customer = await Customer.findById(order.customer);
  if (customer) await customer.updateStats();

  res.json({
    success: true,
    message: 'Xác nhận thanh toán thành công',
    data: order,
  });
});
