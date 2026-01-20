const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

// Require authentication + admin role for all user routes
router.use(authenticate);
router.use(authorize('admin'));

// CRUD
router.get('/', userController.getUsers);
router.get('/:id', userController.getUser);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

// Special actions
router.patch('/:id/toggle-active', userController.toggleActive);
router.patch('/:id/reset-password', userController.resetPassword);

module.exports = router;
