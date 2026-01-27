const { Order, Customer } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * Helper lấy cấu hình SePay
 */
const getSePayConfig = () => {
  return {
    bankCode: process.env.SEPAY_BANK_CODE || 'MBBank',
    bankAccount: process.env.SEPAY_BANK_ACCOUNT || '0336216699', // Default fallback
    beneficiary: process.env.SEPAY_BANK_BENEFICIARY || 'TRAN QUANG HIEU', // Default fallback
    webhookKey: process.env.SEPAY_WEBHOOK_KEY || '',
  };
};

/**
 * Tạo URL mã QR SePay cho thanh toán
 * @param {string} orderCode - Mã đơn hàng
 * @param {number} amount - Số tiền cần thanh toán
 */
const generateQRUrl = (orderCode, amount) => {
  const config = getSePayConfig();
  
  // Nội dung chuyển khoản chứa mã đơn hàng
  const transferContent = orderCode;
  
  // Tạo URL QR từ SePay
  const qrUrl = `https://qr.sepay.vn/img?bank=${config.bankCode}&acc=${config.bankAccount}&amount=${amount}&des=${transferContent}`;
  
  return qrUrl;
};

/**
 * Lấy thông tin thanh toán cho đơn hàng
 * @route GET /api/sepay/payment-info/:orderCode
 * @access Public
 */
exports.getPaymentInfo = asyncHandler(async (req, res) => {
  const { orderCode } = req.params;
  const config = getSePayConfig();

  const order = await Order.findOne({ orderCode });

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  // Tạo thông tin thanh toán
  const paymentInfo = {
    orderCode: order.orderCode,
    amount: order.finalAmount,
    bankInfo: {
      bankCode: config.bankCode,
      bankAccount: config.bankAccount,
      beneficiary: config.beneficiary,
    },
    qrUrl: generateQRUrl(order.orderCode, order.finalAmount),
    transferContent: order.orderCode,
    paymentStatus: order.paymentStatus,
  };

  res.json({
    success: true,
    data: paymentInfo,
  });
});

/**
 * Kiểm tra trạng thái thanh toán của đơn hàng
 * @route GET /api/sepay/check-payment/:orderCode
 * @access Public
 */
exports.checkPaymentStatus = asyncHandler(async (req, res) => {
  const { orderCode } = req.params;

  // Disable cache for this endpoint
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.removeHeader('Etag'); // Disable ETag generation

  const order = await Order.findOne({ orderCode });

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy đơn hàng',
    });
  }

  res.json({
    success: true,
    data: {
      orderCode: order.orderCode,
      paymentStatus: order.paymentStatus,
      paymentTime: order.paymentTime,
      paymentCode: order.paymentCode,
    },
  });
});

/**
 * Webhook callback từ SePay khi có giao dịch
 * @route POST /api/sepay/webhook
 * @access Public (với API Key xác thực)
 * 
 * Payload mẫu từ SePay:
 * {
 *   "id": 92704,
 *   "gateway": "Vietcombank",
 *   "transactionDate": "2023-03-25 14:02:37",
 *   "accountNumber": "0123499999",
 *   "subAccount": null,
 *   "transferType": "in",
 *   "transferAmount": 2277000,
 *   "accumulated": 19077000,
 *   "code": null,
 *   "content": "chuyen tien PK202601270001",
 *   "referenceCode": "MBVCB.3278907687",
 *   "description": "Toàn bộ nội dung SMS từ NH"
 * }
 */
exports.webhookHandler = asyncHandler(async (req, res) => {
  const config = getSePayConfig();
  
  // 1. Xác thực request từ SePay (nếu có dùng API Key)
  if (config.webhookKey) {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    if (authHeader !== `Apikey ${config.webhookKey}`) {
      console.error('Invalid webhook authorization');
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
  }

  // 2. Đọc dữ liệu JSON từ webhook
  const data = req.body;
  // ... rest of the function remains the same ...
  
  // Log webhook để debug
  console.log('SePay Webhook received:', JSON.stringify(data, null, 2));

  // Kiểm tra dữ liệu hợp lệ
  if (!data || !data.transferAmount || !data.content) {
    console.error('Invalid webhook data');
    return res.status(200).json({ success: true, message: 'Invalid data, ignored' });
  }

  // Chỉ xử lý giao dịch tiền vào
  if (data.transferType !== 'in') {
    console.log('Not an incoming transfer, ignored');
    return res.status(200).json({ success: true });
  }

  // 3. Lấy thông tin từ webhook
  const content = data.content || '';
  const amount = data.transferAmount;
  const transactionDate = data.transactionDate;
  const referenceCode = data.referenceCode || '';

  // 4. Tìm mã đơn hàng từ nội dung chuyển khoản
  // Mã đơn hàng có format: PK + YYYYMMDD + 4 số (ví dụ: PK202601270001)
  const orderCodeMatch = content.toUpperCase().match(/PK\d{12}/);
  
  if (!orderCodeMatch) {
    console.log('Order code not found in content:', content);
    return res.status(200).json({ success: true, message: 'Order code not found' });
  }

  const orderCode = orderCodeMatch[0];
  console.log('Found order code:', orderCode);

  // 5. Tìm và cập nhật đơn hàng
  const order = await Order.findOne({ orderCode });

  if (!order) {
    console.error('Order not found:', orderCode);
    return res.status(200).json({ success: true, message: 'Order not found' });
  }

  // Kiểm tra đơn hàng đã thanh toán chưa
  if (order.paymentStatus === 'success') {
    console.log('Order already paid:', orderCode);
    return res.status(200).json({ success: true, message: 'Order already paid' });
  }

  // Kiểm tra số tiền có khớp không (cho phép sai lệch 1000đ để tránh lỗi làm tròn)
  const amountDiff = Math.abs(order.finalAmount - amount);
  if (amountDiff > 1000) {
    console.error(`Amount mismatch for order ${orderCode}: expected ${order.finalAmount}, got ${amount}`);
    // Vẫn cập nhật đơn hàng nhưng ghi chú số tiền không khớp
    order.customerNotes = (order.customerNotes || '') + `\n[SePay] Số tiền thanh toán: ${amount}đ (không khớp với ${order.finalAmount}đ)`;
  }

  // 6. Cập nhật trạng thái thanh toán
  order.paymentStatus = 'success';
  order.paymentCode = referenceCode;
  order.paymentTime = transactionDate ? new Date(transactionDate) : new Date();

  // Tự động cập nhật status đơn hàng
  if (order.status === 'open') {
    order.status = 'confirmed';
  }

  await order.save();

  console.log(`Order ${orderCode} marked as PAID.`);

  // 7. Cập nhật thống kê khách hàng
  if (order.customer) {
    const customer = await Customer.findById(order.customer);
    if (customer) {
      await customer.updateStats();
    }
  }

  // 8. Trả về phản hồi 200 OK cho SePay
  res.status(200).json({ success: true, message: 'Webhook processed successfully' });
});

/**
 * Tạo thông tin thanh toán mới cho đơn hàng (gọi khi tạo đơn hàng mới)
 * Hàm này dùng nội bộ, không phải API endpoint
 */
exports.generatePaymentData = (orderCode, amount) => {
  const config = getSePayConfig();
  return {
    qrUrl: generateQRUrl(orderCode, amount),
    bankInfo: {
      bankCode: config.bankCode,
      bankAccount: config.bankAccount,
      beneficiary: config.beneficiary,
    },
    transferContent: orderCode,
  };
};
