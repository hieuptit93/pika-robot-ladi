const mongoose = require('mongoose');

// Sub-schema for form fields
const formFieldSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  placeholder: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    enum: ['text', 'tel', 'email', 'number', 'select'],
    default: 'text',
  },
  required: {
    type: Boolean,
    default: false,
  },
  options: [{
    type: String,
  }],
}, { _id: false });

const formOrderConfigSchema = new mongoose.Schema({
  // Tên định danh config (để có thể tạo nhiều config nếu cần)
  name: {
    type: String,
    unique: true,
    default: 'default',
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Sản phẩm là bắt buộc'],
  },
  remainingSlots: {
    type: Number,
    default: 100,
    min: 0,
  },
  totalSlots: {
    type: Number,
    default: 1000,
    min: 0,
  },
  subscriptionValue: {
    type: Number,
    default: 0,
  },
  softwareMonthlyFee: {
    type: Number,
    default: 0,
  },
  softwareIntro: {
    type: String,
    default: '',
  },
  softwareDetail: {
    type: String,
    default: '',
  },
  formFields: {
    type: [formFieldSchema],
    default: [],
  },
  submitButtonText: {
    type: String,
    default: 'ĐẶT MUA ROBOT',
  },
  benefits: [{
    type: String,
  }],
  formTitle: {
    type: String,
    default: 'ĐẶT HÀNG NGAY',
  },
  disclaimer: {
    type: String,
    default: '',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Ensure only one active config at a time
formOrderConfigSchema.pre('save', async function() {
  if (this.isActive && (this.isModified('isActive') || this.isNew)) {
    await this.constructor.updateMany(
      { _id: { $ne: this._id }, isActive: true },
      { isActive: false }
    );
  }
});

module.exports = mongoose.model('FormOrderConfig', formOrderConfigSchema);
