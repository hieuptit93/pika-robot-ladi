const mongoose = require('mongoose');

const voucherSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Vui lòng nhập mã giảm giá'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      trim: true,
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'], // percentage: theo %, fixed: theo số tiền
      required: true,
      default: 'fixed',
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0,
    },
    maxDiscountAmount: {
      type: Number, // Số tiền giảm tối đa (chỉ áp dụng cho discountType = percentage)
      default: null,
    },
    minOrderValue: {
      type: Number, // Giá trị đơn hàng tối thiểu để áp dụng
      default: 0,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    usageLimit: {
      type: Number, // Tổng số lần mã có thể sử dụng
      default: null, // null = không giới hạn
    },
    usedCount: {
      type: Number, // Số lần đã sử dụng
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Method kiểm tra voucher có hợp lệ không
voucherSchema.methods.isValid = function (orderValue) {
  const now = new Date();
  
  // Kiểm tra kích hoạt
  if (!this.isActive) return { valid: false, message: 'Mã giảm giá đã bị khóa' };
  
  // Kiểm tra thời gian
  if (now < this.startDate) return { valid: false, message: 'Mã giảm giá chưa đến đợt áp dụng' };
  if (now > this.endDate) return { valid: false, message: 'Mã giảm giá đã hết hạn' };
  
  // Kiểm tra số lượng
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit) {
    return { valid: false, message: 'Mã giảm giá đã hết lượt sử dụng' };
  }
  
  // Kiểm tra giá trị đơn hàng tối thiểu
  if (orderValue < this.minOrderValue) {
    return { 
      valid: false, 
      message: `Đơn hàng phải từ ${this.minOrderValue.toLocaleString('vi-VN')}đ để sử dụng mã này` 
    };
  }
  
  return { valid: true };
};

// Method tính toán số tiền được giảm
voucherSchema.methods.calculateDiscount = function (orderValue) {
  let discountAmount = 0;
  
  if (this.discountType === 'fixed') {
    discountAmount = this.discountValue;
  } else {
    // percentage
    discountAmount = (orderValue * this.discountValue) / 100;
    
    // Áp dụng maxDiscountAmount nếu có
    if (this.maxDiscountAmount !== null) {
      discountAmount = Math.min(discountAmount, this.maxDiscountAmount);
    }
  }
  
  // Không được giảm quá giá trị đơn hàng
  return Math.min(discountAmount, orderValue);
};

const Voucher = mongoose.model('Voucher', voucherSchema);

module.exports = Voucher;
