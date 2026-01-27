const express = require('express');
const router = express.Router();
const voucherController = require('../controllers/voucherController');

const { checkVoucherLimiter } = require('../middleware/rateLimiter');

// Route check mã (Public) - Áp dụng Rate Limit chống Brute Force
router.post('/check', checkVoucherLimiter, voucherController.checkVoucher);

// Route tạo mã (Nên bảo vệ bằng middleware auth, nhưng tạm thời để public cho việc setup nhanh)
// Trong thực tế cần thêm protect middleware
router.post('/', voucherController.createVoucher);

module.exports = router;
