const express = require('express');
const router = express.Router();
const shipmentController = require('../controllers/shipmentController');
const { authenticate, authorize } = require('../middleware/auth');

// Public route for tracking
router.get('/track/:trackingNumber', shipmentController.trackShipment);

// Protected routes
router.use(authenticate);

// Stats
router.get('/stats', shipmentController.getShipmentStats);

// CRUD
router.get('/', shipmentController.getShipments);
router.get('/:id', shipmentController.getShipment);
router.post('/', shipmentController.createShipment);
router.put('/:id', shipmentController.updateShipment);
router.delete('/:id', authorize('admin'), shipmentController.deleteShipment);

// Status updates
router.patch('/:id/status', shipmentController.updateShipmentStatus);

module.exports = router;
