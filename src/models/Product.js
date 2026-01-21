const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tên sản phẩm là bắt buộc'],
    trim: true,
  },
  sku: {
    type: String,
    unique: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    enum: ['robot', 'subscription', 'accessory', 'bundle'],
    default: 'robot',
  },
  price: {
    type: Number,
    required: [true, 'Giá sản phẩm là bắt buộc'],
    min: 0,
  },
  discountedPrice: {
    type: Number,
    default: 0,
    min: 0,
  },
  depositAmount: {
    type: Number,
    default: 0,
    min: 0,
  },
  subscriptionMonths: {
    type: Number,
    default: 0,
  },
  images: [{
    type: String,
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  stock: {
    type: Number,
    default: 0,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
}, {
  timestamps: true,
});

// Index (sku already indexed via unique: true)
productSchema.index({ name: 'text' });
productSchema.index({ category: 1 });

// Generate SKU if not provided
productSchema.pre('save', function() {
  if (!this.sku) {
    const prefix = this.category.toUpperCase().slice(0, 3);
    const timestamp = Date.now().toString(36).toUpperCase();
    this.sku = `${prefix}-${timestamp}`;
  }
});

module.exports = mongoose.model('Product', productSchema);
