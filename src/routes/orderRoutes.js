const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

const { createOrderLimiter } = require('../middleware/rateLimiter');

// Public route for creating orders from landing page - Áp dụng Rate Limit
router.post('/', createOrderLimiter, optionalAuth, orderController.createOrder);

// Protected routes
router.use(authenticate);

// Stats and special routes (must come before /:id)
router.get('/stats', orderController.getOrderStats);

// Bulk operations
router.patch('/bulk', authorize('admin', 'manager'), orderController.bulkUpdateOrders);

// Order CRUD
router.get('/', orderController.getOrders);
router.get('/code/:orderCode', orderController.getOrderByCode);
router.get('/:id', orderController.getOrder);
router.put('/:id', orderController.updateOrder);
router.delete('/:id', authorize('admin'), orderController.deleteOrder);

// Status updates
router.patch('/:id/status', orderController.updateOrderStatus);
router.post('/:id/confirm-payment', orderController.confirmPayment);

module.exports = router;
