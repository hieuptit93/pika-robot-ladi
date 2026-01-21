const { FormOrderConfig, Product } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get active form order config (public)
// @route   GET /api/form-order-config/active
// @access  Public
exports.getActiveConfig = asyncHandler(async (req, res) => {
  const config = await FormOrderConfig.findOne({ isActive: true })
    .populate('productId', 'name sku price discountedPrice subscriptionMonths images isActive');

  if (!config) {
    return res.status(404).json({
      success: false,
      message: 'Chưa có cấu hình form đặt hàng',
    });
  }

  res.json({
    success: true,
    data: config,
  });
});

// @desc    Get all form order configs
// @route   GET /api/form-order-config
// @access  Private
exports.getAllConfigs = asyncHandler(async (req, res) => {
  const configs = await FormOrderConfig.find()
    .populate('productId', 'name sku price discountedPrice')
    .sort({ isActive: -1, updatedAt: -1 });

  res.json({
    success: true,
    data: configs,
  });
});

// @desc    Get single form order config by ID
// @route   GET /api/form-order-config/:id
// @access  Private
exports.getConfigById = asyncHandler(async (req, res) => {
  const config = await FormOrderConfig.findById(req.params.id)
    .populate('productId', 'name sku price discountedPrice subscriptionMonths images');

  if (!config) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy cấu hình',
    });
  }

  res.json({
    success: true,
    data: config,
  });
});

// @desc    Create form order config
// @route   POST /api/form-order-config
// @access  Private (admin, manager)
exports.createConfig = asyncHandler(async (req, res) => {
  const {
    name,
    productId,
    remainingSlots,
    totalSlots,
    subscriptionValue,
    softwareMonthlyFee,
    softwareIntro,
    softwareDetail,
    formFields,
    submitButtonText,
    benefits,
    formTitle,
    disclaimer,
    isActive,
  } = req.body;

  // Validate product exists
  const product = await Product.findById(productId);
  if (!product) {
    return res.status(400).json({
      success: false,
      message: 'Sản phẩm không tồn tại',
    });
  }

  // Check name uniqueness if provided
  if (name) {
    const existing = await FormOrderConfig.findOne({ name });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Tên cấu hình đã tồn tại',
      });
    }
  }

  const config = await FormOrderConfig.create({
    name,
    productId,
    remainingSlots,
    totalSlots,
    subscriptionValue,
    softwareMonthlyFee,
    softwareIntro,
    softwareDetail,
    formFields,
    submitButtonText,
    benefits,
    formTitle,
    disclaimer,
    isActive,
  });

  res.status(201).json({
    success: true,
    message: 'Tạo cấu hình thành công',
    data: config,
  });
});

// @desc    Update form order config
// @route   PUT /api/form-order-config/:id
// @access  Private (admin, manager)
exports.updateConfig = asyncHandler(async (req, res) => {
  const config = await FormOrderConfig.findById(req.params.id);

  if (!config) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy cấu hình',
    });
  }

  const {
    name,
    productId,
    remainingSlots,
    totalSlots,
    subscriptionValue,
    softwareMonthlyFee,
    softwareIntro,
    softwareDetail,
    formFields,
    submitButtonText,
    benefits,
    formTitle,
    disclaimer,
    isActive,
  } = req.body;

  // Validate product if changed
  if (productId && productId !== config.productId.toString()) {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(400).json({
        success: false,
        message: 'Sản phẩm không tồn tại',
      });
    }
    config.productId = productId;
  }

  // Check name uniqueness if changed
  if (name && name !== config.name) {
    const existing = await FormOrderConfig.findOne({ name });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Tên cấu hình đã tồn tại',
      });
    }
    config.name = name;
  }

  // Update fields
  if (remainingSlots !== undefined) config.remainingSlots = remainingSlots;
  if (totalSlots !== undefined) config.totalSlots = totalSlots;
  if (subscriptionValue !== undefined) config.subscriptionValue = subscriptionValue;
  if (softwareMonthlyFee !== undefined) config.softwareMonthlyFee = softwareMonthlyFee;
  if (softwareIntro !== undefined) config.softwareIntro = softwareIntro;
  if (softwareDetail !== undefined) config.softwareDetail = softwareDetail;
  if (formFields !== undefined) config.formFields = formFields;
  if (submitButtonText !== undefined) config.submitButtonText = submitButtonText;
  if (benefits !== undefined) config.benefits = benefits;
  if (formTitle !== undefined) config.formTitle = formTitle;
  if (disclaimer !== undefined) config.disclaimer = disclaimer;
  if (isActive !== undefined) config.isActive = isActive;

  await config.save();

  res.json({
    success: true,
    message: 'Cập nhật cấu hình thành công',
    data: config,
  });
});

// @desc    Delete form order config
// @route   DELETE /api/form-order-config/:id
// @access  Private (admin only)
exports.deleteConfig = asyncHandler(async (req, res) => {
  const config = await FormOrderConfig.findById(req.params.id);

  if (!config) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy cấu hình',
    });
  }

  await config.deleteOne();

  res.json({
    success: true,
    message: 'Đã xóa cấu hình',
  });
});

// @desc    Set config as active
// @route   PATCH /api/form-order-config/:id/activate
// @access  Private (admin, manager)
exports.activateConfig = asyncHandler(async (req, res) => {
  const config = await FormOrderConfig.findById(req.params.id);

  if (!config) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy cấu hình',
    });
  }

  config.isActive = true;
  await config.save();

  res.json({
    success: true,
    message: 'Đã kích hoạt cấu hình',
    data: config,
  });
});

// @desc    Decrease remaining slots
// @route   PATCH /api/form-order-config/decrement-slot
// @access  Public
exports.decrementSlot = asyncHandler(async (req, res) => {
  const config = await FormOrderConfig.findOne({ isActive: true });

  if (!config) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy cấu hình',
    });
  }

  if (config.remainingSlots > 0) {
    config.remainingSlots -= 1;
    await config.save();
  }

  res.json({
    success: true,
    data: { remainingSlots: config.remainingSlots },
  });
});
