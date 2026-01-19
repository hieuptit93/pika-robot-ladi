const mongoose = require('mongoose');

// Order item sub-schema
const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  },
  productName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0,
  },
}, { _id: false });

// Shipping address sub-schema
const shippingAddressSchema = new mongoose.Schema({
  fullName: String,
  phone: String,
  province: String,
  district: String,
  ward: String,
  address: String,
  fullAddress: String,
  notes: String,
}, { _id: false });

// UTM tracking sub-schema
const utmSchema = new mongoose.Schema({
  source: String,
  medium: String,
  campaign: String,
  pageUrl: String,
}, { _id: false });

// Main Order schema
const orderSchema = new mongoose.Schema({
  orderCode: {
    type: String,
    required: true,
    unique: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
  },
  // Denormalized customer info for quick access
  customerInfo: {
    fullName: String,
    email: String,
    phone: String,
  },
  items: [orderItemSchema],
  totalQuantity: {
    type: Number,
    default: 0,
  },
  totalAmount: {
    type: Number,
    default: 0,
  },
  discountAmount: {
    type: Number,
    default: 0,
  },
  shippingFee: {
    type: Number,
    default: 0,
  },
  finalAmount: {
    type: Number,
    default: 0,
  },
  // Order status
  status: {
    type: String,
    enum: ['open', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'open',
  },
  // Payment info
  paymentMethod: {
    type: String,
    enum: ['BANK', 'COD', 'MOMO', 'VNPAY', 'OTHER'],
    default: 'BANK',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'success', 'failed', 'refunded'],
    default: 'pending',
  },
  paymentCode: {
    type: String,
    default: '',
  },
  paymentTime: {
    type: Date,
  },
  // Shipping info
  shippingStatus: {
    type: String,
    enum: ['pending', 'ready_to_ship', 'shipping', 'delivered', 'returned', 'failed'],
    default: 'pending',
  },
  shippingAddress: shippingAddressSchema,
  billingAddress: shippingAddressSchema,
  // Tracking
  utm: utmSchema,
  // Assignment
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  assignedToEmail: {
    type: String,
    default: '',
  },
  // Child level (for educational products)
  childLevel: {
    type: String,
    default: '',
  },
  // Notes
  customerNotes: {
    type: String,
    default: '',
  },
  internalNotes: {
    type: String,
    default: '',
  },
  // Timeline
  orderDate: {
    type: Date,
    default: Date.now,
  },
  confirmedAt: Date,
  shippedAt: Date,
  deliveredAt: Date,
  cancelledAt: Date,
  // Tags for filtering
  tags: [{
    type: String,
  }],
  // Source tracking
  source: {
    type: String,
    default: 'landing_page',
  },
}, {
  timestamps: true,
});

// Indexes for performance (orderCode already indexed via unique: true)
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ shippingStatus: 1 });
orderSchema.index({ orderDate: -1 });
orderSchema.index({ 'customerInfo.phone': 1 });
orderSchema.index({ 'customerInfo.email': 1 });
orderSchema.index({ assignedTo: 1 });
orderSchema.index({ createdAt: -1 });

// Compound indexes
orderSchema.index({ status: 1, paymentStatus: 1 });
orderSchema.index({ status: 1, shippingStatus: 1 });

// Text search index
orderSchema.index({ 
  orderCode: 'text', 
  'customerInfo.fullName': 'text',
  'customerInfo.phone': 'text',
  'customerInfo.email': 'text',
});

// Pre-save: Calculate totals
orderSchema.pre('save', function() {
  if (this.items && this.items.length > 0) {
    this.totalQuantity = this.items.reduce((sum, item) => sum + item.quantity, 0);
    this.totalAmount = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  }
  this.finalAmount = this.totalAmount - this.discountAmount + this.shippingFee;
});

// Static method to generate order code
orderSchema.statics.generateOrderCode = async function() {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  
  // Find the last order of today
  const lastOrder = await this.findOne({
    orderCode: new RegExp(`^PK${dateStr}`)
  }).sort({ orderCode: -1 });

  let sequence = 1;
  if (lastOrder) {
    const lastSequence = parseInt(lastOrder.orderCode.slice(-4));
    sequence = lastSequence + 1;
  }

  return `PK${dateStr}${sequence.toString().padStart(4, '0')}`;
};

// Instance method to update status
orderSchema.methods.updateStatus = async function(newStatus, note = '') {
  const now = new Date();
  const previousStatus = this.status;
  this.status = newStatus;

  switch (newStatus) {
    case 'confirmed':
      this.confirmedAt = now;
      break;
    case 'shipped':
      this.shippedAt = now;
      this.shippingStatus = 'shipping';
      break;
    case 'delivered':
      this.deliveredAt = now;
      this.shippingStatus = 'delivered';
      break;
    case 'cancelled':
      this.cancelledAt = now;
      break;
  }

  if (note) {
    this.internalNotes += `\n[${now.toISOString()}] ${previousStatus} -> ${newStatus}: ${note}`;
  }

  await this.save();
  return this;
};

module.exports = mongoose.model('Order', orderSchema);
