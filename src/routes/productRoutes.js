const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');

// Public route for active products
router.get('/active', productController.getActiveProducts);

// Protected routes
router.use(authenticate);

// CRUD
router.get('/', productController.getProducts);
router.get('/:id', productController.getProduct);
router.post('/', authorize('admin', 'manager'), productController.createProduct);
router.put('/:id', authorize('admin', 'manager'), productController.updateProduct);
router.delete('/:id', authorize('admin'), productController.deleteProduct);

// Special operations
router.patch('/:id/toggle', authorize('admin', 'manager'), productController.toggleProduct);
router.patch('/:id/slots', authorize('admin', 'manager'), productController.updateSlots);

module.exports = router;
