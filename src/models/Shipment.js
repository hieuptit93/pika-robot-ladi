const mongoose = require('mongoose');

// Shipment timeline event
const timelineEventSchema = new mongoose.Schema({
  status: String,
  description: String,
  location: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

const shipmentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  orderCode: {
    type: String,
    required: true,
  },
  // Carrier info
  carrier: {
    type: String,
    enum: ['GHTK', 'GHN', 'VNPOST', 'VIETTEL_POST', 'J&T', 'NINJAVAN', 'OTHER'],
    required: true,
  },
  trackingNumber: {
    type: String,
    required: true,
  },
  // Status
  status: {
    type: String,
    enum: ['created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned'],
    default: 'created',
  },
  // Recipient info
  recipientName: String,
  recipientPhone: String,
  recipientAddress: String,
  // Weight and dimensions
  weight: {
    type: Number, // in grams
    default: 0,
  },
  dimensions: {
    length: Number, // in cm
    width: Number,
    height: Number,
  },
  // Fees
  shippingFee: {
    type: Number,
    default: 0,
  },
  codAmount: {
    type: Number,
    default: 0,
  },
  isCOD: {
    type: Boolean,
    default: false,
  },
  // Timeline
  timeline: [timelineEventSchema],
  // Dates
  pickupDate: Date,
  estimatedDeliveryDate: Date,
  actualDeliveryDate: Date,
  // Notes
  notes: String,
  failureReason: String,
  // Carrier response data
  carrierData: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  // Created by
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Indexes
shipmentSchema.index({ order: 1 });
shipmentSchema.index({ orderCode: 1 });
shipmentSchema.index({ trackingNumber: 1 });
shipmentSchema.index({ carrier: 1 });
shipmentSchema.index({ status: 1 });
shipmentSchema.index({ createdAt: -1 });

// Add timeline event
shipmentSchema.methods.addTimelineEvent = function(status, description, location = '') {
  this.timeline.push({
    status,
    description,
    location,
    timestamp: new Date(),
  });
  this.status = status;
  return this.save();
};

// Update status
shipmentSchema.methods.updateStatus = async function(newStatus, description = '', location = '') {
  this.addTimelineEvent(newStatus, description, location);
  
  // Update related order shipping status
  const Order = mongoose.model('Order');
  const order = await Order.findById(this.order);
  
  if (order) {
    const statusMap = {
      'created': 'ready_to_ship',
      'picked_up': 'shipping',
      'in_transit': 'shipping',
      'out_for_delivery': 'shipping',
      'delivered': 'delivered',
      'failed': 'failed',
      'returned': 'returned',
    };
    
    order.shippingStatus = statusMap[newStatus] || order.shippingStatus;
    
    if (newStatus === 'delivered') {
      order.status = 'delivered';
      order.deliveredAt = new Date();
    }
    
    await order.save();
  }
  
  return this;
};

module.exports = mongoose.model('Shipment', shipmentSchema);
