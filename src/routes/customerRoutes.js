const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes are protected
router.use(authenticate);

// Stats
router.get('/stats', customerController.getCustomerStats);

// CRUD
router.get('/', customerController.getCustomers);
router.get('/phone/:phone', customerController.getCustomerByPhone);
router.get('/:id', customerController.getCustomer);
router.post('/', customerController.createCustomer);
router.put('/:id', customerController.updateCustomer);
router.delete('/:id', authorize('admin'), customerController.deleteCustomer);

// Address management
router.post('/:id/addresses', customerController.addAddress);

// Customer orders
router.get('/:id/orders', customerController.getCustomerOrders);

module.exports = router;
