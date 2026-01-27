const rateLimit = require('express-rate-limit');

// Limiter cho tạo đơn hàng: Tối đa 5 đơn / 1 IP / 1 giờ
// Ngăn chặn spam đơn hàng
exports.createOrderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,
  message: {
    success: false,
    message: 'Bạn đã tạo quá nhiều đơn hàng. Vui lòng thử lại sau 1 giờ.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limiter cho check voucher: Tối đa 10 lần thử / 1 IP / 15 phút
// Ngăn chặn dò mã (Brute force)
exports.checkVoucherLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: {
    success: false,
    message: 'Bạn đã thử mã quá nhiều lần. Vui lòng thử lại sau 15 phút.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limiter chung cho API public: 100 req / 15 phút
exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
