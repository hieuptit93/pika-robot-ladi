const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productName: {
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
  images: [{
    type: String,
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  remainingSlots: {
    type: Number,
    default: 0,
    min: 0,
  },
  totalSlots: {
    type: Number,
    default: 0,
    min: 0,
  },
  status: {
    type: String,
    enum: ['in-stock', 'pre-order', 'out-of-stock'],
    default: 'in-stock',
  },
  tag: {
    type: String,
    trim: true,
  },
  buttonText: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

// Index (sku already indexed via unique: true)
productSchema.index({ productName: 'text' });
productSchema.index({ status: 1 });

// Generate SKU if not provided
productSchema.pre('save', function() {
  if (!this.sku) {
    const prefix = 'PRD';
    const timestamp = Date.now().toString(36).toUpperCase();
    this.sku = `${prefix}-${timestamp}`;
  }
});

module.exports = mongoose.model('Product', productSchema);
