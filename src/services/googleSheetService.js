const { GoogleSpreadsheet } = require('google-spreadsheet');
const { JWT } = require('google-auth-library');

// Helper định dạng ngày giờ VN
const formatDateVN = (date) => {
  return new Date(date).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh'
  });
};

const appendOrderToSheet = async (order) => {
  try {
    // Kiểm tra cấu hình
    if (!process.env.GOOGLE_SHEET_ID || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
      console.warn('Google Sheet configuration missing. Skip saving to sheet.');
      return;
    }

    // Xử lý Private Key cẩn thận hơn
    let privateKey = process.env.GOOGLE_PRIVATE_KEY;
    if (!privateKey) throw new Error('GOOGLE_PRIVATE_KEY is missing');

    // 1. Xử lý ký tự xuống dòng (nếu user copy vào .env dưới dạng một dòng dài có \n)
    privateKey = privateKey.replace(/\\n/g, '\n');

    // 2. Loại bỏ dấu ngoặc kép bao quanh nếu có
    if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
      privateKey = privateKey.slice(1, -1);
    }

    // Khởi tạo Auth
    const serviceAccountAuth = new JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: privateKey,
      scopes: [
        'https://www.googleapis.com/auth/spreadsheets',
      ],
    });

    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID, serviceAccountAuth);

    // Load thông tin sheet
    await doc.loadInfo();

    // Lấy sheet đầu tiên
    const sheet = doc.sheetsByIndex[0];

    // Chuẩn bị dữ liệu row
    const rowData = {
      'Mã đơn': order.orderCode,
      'Ngày tạo': formatDateVN(order.createdAt),
      'Họ tên': order.customerInfo?.fullName || '',
      'Số điện thoại': order.customerInfo?.phone ? `'${order.customerInfo.phone}` : '', // Thêm ' để giữ format số
      'Email': order.customerInfo?.email || '',
      'Địa chỉ': order.shippingAddress?.fullAddress || '',
      'Sản phẩm': order.items?.map(i => `${i.productName} (x${i.quantity})`).join(', ') || '',
      'Tổng tiền': order.finalAmount,
      'Trạng thái TT': order.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : (order.paymentStatus === 'success' ? 'Đã thanh toán' : 'Chờ thanh toán'),
      'Ghi chú': order.customerNotes || '',
      'Mã Voucher': order.voucherCode || '',
    };

    // Nếu header chưa setup đúng, có thể truyền array thay vì object (cần đúng thứ tự cột)
    // Nhưng object an toàn hơn nếu header map đúng.
    // Để an toàn nhất cho lần chạy đầu, ta add row
    
    await sheet.addRow(rowData);
    console.log(`Đã lưu đơn hàng ${order.orderCode} vào Google Sheet`);

  } catch (error) {
    console.error('Lỗi khi lưu vào Google Sheet:', error.message);
    // Không throw error để tránh ảnh hưởng luồng chính
  }
};

module.exports = {
  appendOrderToSheet
};
