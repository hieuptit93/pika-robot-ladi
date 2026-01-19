const { Shipment, Order } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get all shipments
// @route   GET /api/shipments
// @access  Private
exports.getShipments = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    status,
    carrier,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  // Build query
  const query = {};

  if (status) query.status = status;
  if (carrier) query.carrier = carrier;

  if (search) {
    query.$or = [
      { trackingNumber: { $regex: search, $options: 'i' } },
      { orderCode: { $regex: search, $options: 'i' } },
      { recipientName: { $regex: search, $options: 'i' } },
      { recipientPhone: { $regex: search, $options: 'i' } },
    ];
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  const [shipments, total] = await Promise.all([
    Shipment.find(query)
      .populate('order', 'orderCode status customerInfo')
      .populate('createdBy', 'fullName email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Shipment.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      shipments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// @desc    Get single shipment
// @route   GET /api/shipments/:id
// @access  Private
exports.getShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id)
    .populate('order')
    .populate('createdBy', 'fullName email');

  if (!shipment) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy vận đơn',
    });
  }

  res.json({
    success: true,
    data: shipment,
  });
});

// @desc    Get shipment by tracking number
// @route   GET /api/shipments/track/:trackingNumber
// @access  Public
exports.trackShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({ 
    trackingNumber: req.params.trackingNumber 
  }).select('trackingNumber carrier status timeline estimatedDeliveryDate actualDeliveryDate');

  if (!shipment) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy vận đơn',
    });
  }

  res.json({
    success: true,
    data: shipment,
  });
});

// @desc    Create shipment
// @route   POST /api/shipments
// @access  Private
exports.createShipment = asyncHandler(async (req, res) => {
  const {
    orderId,
    carrier,
    trackingNumber,
    weight,
    dimensions,
    shippingFee,
    codAmount,
    isCOD,
    notes,
    estimatedDeliveryDate,
  } = req.body;

  // Validate order
  const order = await Order.findById(orderId);
  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  // Check if shipment already exists
  const existingShipment = await Shipment.findOne({ order: orderId });
  if (existingShipment) {
    return res.status(400).json({
      success: false,
      message: 'Đơn hàng đã có vận đơn',
    });
  }

  // Create shipment
  const shipment = await Shipment.create({
    order: orderId,
    orderCode: order.orderCode,
    carrier,
    trackingNumber,
    recipientName: order.shippingAddress?.fullName || order.customerInfo.fullName,
    recipientPhone: order.shippingAddress?.phone || order.customerInfo.phone,
    recipientAddress: order.shippingAddress?.fullAddress || '',
    weight,
    dimensions,
    shippingFee,
    codAmount,
    isCOD,
    notes,
    estimatedDeliveryDate: estimatedDeliveryDate ? new Date(estimatedDeliveryDate) : null,
    createdBy: req.user._id,
    timeline: [{
      status: 'created',
      description: 'Vận đơn được tạo',
      timestamp: new Date(),
    }],
  });

  // Update order status
  order.shippingStatus = 'ready_to_ship';
  if (order.status === 'open' || order.status === 'confirmed') {
    order.status = 'processing';
  }
  await order.save();

  res.status(201).json({
    success: true,
    message: 'Tạo vận đơn thành công',
    data: shipment,
  });
});

// @desc    Update shipment
// @route   PUT /api/shipments/:id
// @access  Private
exports.updateShipment = asyncHandler(async (req, res) => {
  const {
    carrier,
    trackingNumber,
    weight,
    dimensions,
    shippingFee,
    codAmount,
    notes,
    estimatedDeliveryDate,
  } = req.body;

  const shipment = await Shipment.findById(req.params.id);

  if (!shipment) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy vận đơn',
    });
  }

  // Update fields
  if (carrier) shipment.carrier = carrier;
  if (trackingNumber) shipment.trackingNumber = trackingNumber;
  if (weight !== undefined) shipment.weight = weight;
  if (dimensions) shipment.dimensions = dimensions;
  if (shippingFee !== undefined) shipment.shippingFee = shippingFee;
  if (codAmount !== undefined) shipment.codAmount = codAmount;
  if (notes !== undefined) shipment.notes = notes;
  if (estimatedDeliveryDate) {
    shipment.estimatedDeliveryDate = new Date(estimatedDeliveryDate);
  }

  await shipment.save();

  res.json({
    success: true,
    message: 'Cập nhật vận đơn thành công',
    data: shipment,
  });
});

// @desc    Update shipment status
// @route   PATCH /api/shipments/:id/status
// @access  Private
exports.updateShipmentStatus = asyncHandler(async (req, res) => {
  const { status, description, location } = req.body;

  const shipment = await Shipment.findById(req.params.id);

  if (!shipment) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy vận đơn',
    });
  }

  await shipment.updateStatus(status, description, location);

  // Handle specific status updates
  if (status === 'delivered') {
    shipment.actualDeliveryDate = new Date();
    await shipment.save();
  }

  res.json({
    success: true,
    message: 'Cập nhật trạng thái vận đơn thành công',
    data: shipment,
  });
});

// @desc    Delete shipment
// @route   DELETE /api/shipments/:id
// @access  Private (Admin only)
exports.deleteShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id);

  if (!shipment) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy vận đơn',
    });
  }

  // Reset order shipping status
  const order = await Order.findById(shipment.order);
  if (order) {
    order.shippingStatus = 'pending';
    await order.save();
  }

  await shipment.deleteOne();

  res.json({
    success: true,
    message: 'Đã xóa vận đơn',
  });
});

// @desc    Get shipment statistics
// @route   GET /api/shipments/stats
// @access  Private
exports.getShipmentStats = asyncHandler(async (req, res) => {
  const [
    totalShipments,
    statusStats,
    carrierStats,
    deliveryStats,
  ] = await Promise.all([
    Shipment.countDocuments(),
    
    Shipment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    
    Shipment.aggregate([
      { $group: { _id: '$carrier', count: { $sum: 1 } } },
    ]),
    
    // Delivery success rate (last 30 days)
    Shipment.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          status: { $in: ['delivered', 'failed', 'returned'] },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalShipments,
      statusStats: statusStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      carrierStats: carrierStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      deliveryStats: deliveryStats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
    },
  });
});

// @desc    Get shipments by order
// @route   GET /api/orders/:orderId/shipments
// @access  Private
exports.getShipmentsByOrder = asyncHandler(async (req, res) => {
  const shipments = await Shipment.find({ order: req.params.orderId })
    .populate('createdBy', 'fullName email');

  res.json({
    success: true,
    data: shipments,
  });
});
