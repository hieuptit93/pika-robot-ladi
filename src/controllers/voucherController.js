const { Voucher } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @desc    Tạo mã giảm giá mới
 * @route   POST /api/vouchers
 * @access  Private (Admin only) - Hiện tại tạm public hoặc check auth cơ bản
 */
exports.createVoucher = asyncHandler(async (req, res) => {
  const {
    code,
    description,
    discountType,
    discountValue,
    maxDiscountAmount,
    minOrderValue,
    startDate,
    endDate,
    usageLimit,
  } = req.body;

  // Kiểm tra mã đã tồn tại chưa
  const voucherExists = await Voucher.findOne({ code: code.toUpperCase() });

  if (voucherExists) {
    res.status(400);
    throw new Error('Mã giảm giá đã tồn tại');
  }

  const voucher = await Voucher.create({
    code,
    description,
    discountType,
    discountValue,
    maxDiscountAmount,
    minOrderValue,
    startDate,
    endDate,
    usageLimit,
    createdBy: req.user ? req.user._id : null, 
  });

  res.status(201).json({
    success: true,
    data: voucher,
  });
});

/**
 * @desc    Kiểm tra mã giảm giá
 * @route   POST /api/vouchers/check
 * @access  Public
 */
exports.checkVoucher = asyncHandler(async (req, res) => {
  const { code, orderValue } = req.body;

  if (!code) {
    res.status(400);
    throw new Error('Vui lòng nhập mã giảm giá');
  }

  const voucher = await Voucher.findOne({ 
    code: code.toUpperCase(), 
    isActive: true 
  });

  if (!voucher) {
    res.status(404);
    throw new Error('Mã giảm giá không tồn tại hoặc đã bị khóa');
  }

  // Validate voucher
  const validation = voucher.isValid(Number(orderValue) || 0);
  
  if (!validation.valid) {
    res.status(400);
    throw new Error(validation.message);
  }

  // Tính toán số tiền được giảm
  const discountAmount = voucher.calculateDiscount(Number(orderValue) || 0);

  res.status(200).json({
    success: true,
    data: {
      code: voucher.code,
      discountType: voucher.discountType,
      discountValue: voucher.discountValue, // Giá trị cấu hình gốc
      discountAmount: discountAmount, // Số tiền thực tế được giảm
      description: voucher.description,
    },
  });
});
