const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Họ tên khách hàng là bắt buộc'],
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'],
  },
  phone: {
    type: String,
    required: [true, 'Số điện thoại là bắt buộc'],
    trim: true,
  },
  addresses: [{
    fullName: String,
    phone: String,
    province: String,
    district: String,
    ward: String,
    address: String,
    fullAddress: String,
    isDefault: {
      type: Boolean,
      default: false,
    },
  }],
  childLevel: {
    type: String,
    trim: true,
    default: '',
  },
  notes: {
    type: String,
    default: '',
  },
  tags: [{
    type: String,
  }],
  totalOrders: {
    type: Number,
    default: 0,
  },
  totalSpent: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// Index for faster queries
customerSchema.index({ phone: 1 });
customerSchema.index({ email: 1 });
customerSchema.index({ fullName: 'text' });

// Virtual for formatted phone
customerSchema.virtual('formattedPhone').get(function() {
  if (!this.phone) return '';
  // Format Vietnamese phone number
  const cleaned = this.phone.replace(/\D/g, '');
  if (cleaned.startsWith('84')) {
    return '+84 ' + cleaned.slice(2);
  }
  return this.phone;
});

// Pre-save middleware to update stats
customerSchema.methods.updateStats = async function() {
  const Order = mongoose.model('Order');
  const orders = await Order.find({ customer: this._id, paymentStatus: 'success' });
  this.totalOrders = orders.length;
  this.totalSpent = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  await this.save();
};

module.exports = mongoose.model('Customer', customerSchema);
