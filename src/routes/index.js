const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const orderRoutes = require('./orderRoutes');
const shipmentRoutes = require('./shipmentRoutes');
const customerRoutes = require('./customerRoutes');
const productRoutes = require('./productRoutes');
const userRoutes = require('./userRoutes');
const formOrderConfigRoutes = require('./formOrderConfigRoutes');
const sepayRoutes = require('./sepayRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/orders', orderRoutes);
router.use('/shipments', shipmentRoutes);
router.use('/customers', customerRoutes);
router.use('/products', productRoutes);
router.use('/users', userRoutes);
router.use('/form-order-config', formOrderConfigRoutes);
router.use('/sepay', sepayRoutes);
router.use('/vouchers', require('./voucherRoutes'));

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
