const { body, param, query } = require('express-validator');

// Order validations
exports.createOrderValidation = [
  body('customerInfo.fullName')
    .trim()
    .notEmpty()
    .withMessage('Họ tên khách hàng là bắt buộc'),
  body('customerInfo.phone')
    .trim()
    .notEmpty()
    .withMessage('Số điện thoại là bắt buộc')
    .matches(/^(0|\+?84)\d{9,10}$/)
    .withMessage('Số điện thoại không hợp lệ'),
  body('customerInfo.email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Email không hợp lệ'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('Đơn hàng phải có ít nhất 1 sản phẩm'),
  body('items.*.productName')
    .trim()
    .notEmpty()
    .withMessage('Tên sản phẩm là bắt buộc'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Số lượng phải lớn hơn 0'),
  body('items.*.price')
    .isFloat({ min: 0 })
    .withMessage('Giá phải là số không âm'),
  body('paymentMethod')
    .optional()
    .isIn(['BANK', 'COD', 'MOMO', 'VNPAY', 'OTHER'])
    .withMessage('Phương thức thanh toán không hợp lệ'),
];

exports.updateOrderValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID đơn hàng không hợp lệ'),
  body('status')
    .optional()
    .isIn(['open', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
    .withMessage('Trạng thái đơn hàng không hợp lệ'),
  body('paymentStatus')
    .optional()
    .isIn(['pending', 'success', 'failed', 'refunded'])
    .withMessage('Trạng thái thanh toán không hợp lệ'),
  body('shippingStatus')
    .optional()
    .isIn(['pending', 'ready_to_ship', 'shipping', 'delivered', 'returned', 'failed'])
    .withMessage('Trạng thái giao hàng không hợp lệ'),
];

// Shipment validations
exports.createShipmentValidation = [
  body('orderId')
    .isMongoId()
    .withMessage('ID đơn hàng không hợp lệ'),
  body('carrier')
    .isIn(['GHTK', 'GHN', 'VNPOST', 'VIETTEL_POST', 'J&T', 'NINJAVAN', 'OTHER'])
    .withMessage('Đơn vị vận chuyển không hợp lệ'),
  body('trackingNumber')
    .trim()
    .notEmpty()
    .withMessage('Mã vận đơn là bắt buộc'),
];

exports.updateShipmentStatusValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID vận đơn không hợp lệ'),
  body('status')
    .isIn(['created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned'])
    .withMessage('Trạng thái vận đơn không hợp lệ'),
];

// Customer validations
exports.createCustomerValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Họ tên là bắt buộc'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Số điện thoại là bắt buộc')
    .matches(/^(0|\+?84)\d{9,10}$/)
    .withMessage('Số điện thoại không hợp lệ'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Email không hợp lệ'),
];

// Product validations
exports.createProductValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Tên sản phẩm là bắt buộc'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Giá phải là số không âm'),
  body('category')
    .optional()
    .isIn(['robot', 'subscription', 'accessory', 'bundle'])
    .withMessage('Danh mục không hợp lệ'),
];

// Auth validations
exports.registerValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email không hợp lệ'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Họ tên là bắt buộc'),
];

exports.loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email không hợp lệ'),
  body('password')
    .notEmpty()
    .withMessage('Mật khẩu là bắt buộc'),
];

// Common query validations
exports.paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Số trang phải lớn hơn 0'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Số lượng mỗi trang phải từ 1-100'),
];

exports.mongoIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID không hợp lệ'),
];
