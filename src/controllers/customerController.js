const { Customer, Order } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private
exports.getCustomers = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  // Build query
  const query = {};

  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  const [customers, total] = await Promise.all([
    Customer.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Customer.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      customers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
exports.getCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy khách hàng',
    });
  }

  // Get customer's orders
  const orders = await Order.find({ customer: customer._id })
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: {
      customer,
      recentOrders: orders,
    },
  });
});

// @desc    Get customer by phone
// @route   GET /api/customers/phone/:phone
// @access  Private
exports.getCustomerByPhone = asyncHandler(async (req, res) => {
  const customer = await Customer.findOne({ phone: req.params.phone });

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy khách hàng',
    });
  }

  res.json({
    success: true,
    data: customer,
  });
});

// @desc    Create customer
// @route   POST /api/customers
// @access  Private
exports.createCustomer = asyncHandler(async (req, res) => {
  const { fullName, email, phone, addresses, childLevel, notes, tags } = req.body;

  // Check if phone already exists
  const existingCustomer = await Customer.findOne({ phone });
  if (existingCustomer) {
    return res.status(400).json({
      success: false,
      message: 'Số điện thoại đã tồn tại',
    });
  }

  const customer = await Customer.create({
    fullName,
    email,
    phone,
    addresses,
    childLevel,
    notes,
    tags,
  });

  res.status(201).json({
    success: true,
    message: 'Tạo khách hàng thành công',
    data: customer,
  });
});

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
exports.updateCustomer = asyncHandler(async (req, res) => {
  const { fullName, email, phone, addresses, childLevel, notes, tags } = req.body;

  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy khách hàng',
    });
  }

  // Check if new phone conflicts with another customer
  if (phone && phone !== customer.phone) {
    const existingCustomer = await Customer.findOne({ phone });
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: 'Số điện thoại đã tồn tại',
      });
    }
  }

  // Update fields
  if (fullName) customer.fullName = fullName;
  if (email !== undefined) customer.email = email;
  if (phone) customer.phone = phone;
  if (addresses) customer.addresses = addresses;
  if (childLevel !== undefined) customer.childLevel = childLevel;
  if (notes !== undefined) customer.notes = notes;
  if (tags) customer.tags = tags;

  await customer.save();

  res.json({
    success: true,
    message: 'Cập nhật khách hàng thành công',
    data: customer,
  });
});

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private (Admin only)
exports.deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy khách hàng',
    });
  }

  // Check if customer has orders
  const orderCount = await Order.countDocuments({ customer: customer._id });
  if (orderCount > 0) {
    return res.status(400).json({
      success: false,
      message: `Không thể xóa khách hàng có ${orderCount} đơn hàng`,
    });
  }

  await customer.deleteOne();

  res.json({
    success: true,
    message: 'Đã xóa khách hàng',
  });
});

// @desc    Add address to customer
// @route   POST /api/customers/:id/addresses
// @access  Private
exports.addAddress = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy khách hàng',
    });
  }

  const { isDefault, ...addressData } = req.body;

  // If new address is default, unset other defaults
  if (isDefault) {
    customer.addresses.forEach(addr => {
      addr.isDefault = false;
    });
  }

  customer.addresses.push({ ...addressData, isDefault });
  await customer.save();

  res.json({
    success: true,
    message: 'Thêm địa chỉ thành công',
    data: customer,
  });
});

// @desc    Get customer orders
// @route   GET /api/customers/:id/orders
// @access  Private
exports.getCustomerOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [orders, total] = await Promise.all([
    Order.find({ customer: req.params.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Order.countDocuments({ customer: req.params.id }),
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

// @desc    Get customer statistics
// @route   GET /api/customers/stats
// @access  Private
exports.getCustomerStats = asyncHandler(async (req, res) => {
  const [
    totalCustomers,
    newCustomersThisMonth,
    topCustomers,
  ] = await Promise.all([
    Customer.countDocuments(),
    
    Customer.countDocuments({
      createdAt: { $gte: new Date(new Date().setDate(1)) },
    }),
    
    Customer.find()
      .sort({ totalSpent: -1 })
      .limit(10)
      .select('fullName phone email totalOrders totalSpent'),
  ]);

  res.json({
    success: true,
    data: {
      totalCustomers,
      newCustomersThisMonth,
      topCustomers,
    },
  });
});
