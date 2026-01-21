const express = require('express');
const router = express.Router();
const formOrderConfigController = require('../controllers/formOrderConfigController');
const { authenticate, authorize } = require('../middleware/auth');

// ========== PUBLIC ROUTES ==========
router.get('/active', formOrderConfigController.getActiveConfig);
router.patch('/decrement-slot', formOrderConfigController.decrementSlot);

// ========== PROTECTED ROUTES ==========
router.use(authenticate);

// Get all configs
router.get('/', formOrderConfigController.getAllConfigs);

// Get single config
router.get('/:id', formOrderConfigController.getConfigById);

// Create config
router.post('/', authorize('admin', 'manager'), formOrderConfigController.createConfig);

// Update config
router.put('/:id', authorize('admin', 'manager'), formOrderConfigController.updateConfig);

// Delete config
router.delete('/:id', authorize('admin'), formOrderConfigController.deleteConfig);

// Activate config
router.patch('/:id/activate', authorize('admin', 'manager'), formOrderConfigController.activateConfig);

module.exports = router;
