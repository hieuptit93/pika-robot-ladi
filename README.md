# Pika Robot Order Management System - Backend API

Hệ thống quản lý đơn hàng Robot Pika - Backend API sử dụng Node.js + MongoDB.

## 🚀 Tính năng

- **Quản lý đơn hàng**: Tạo, xem, cập nhật, xóa đơn hàng
- **Quản lý vận đơn**: Tạo vận đơn, theo dõi trạng thái giao hàng
- **Quản lý khách hàng**: Lưu trữ thông tin khách hàng, lịch sử mua hàng
- **Quản lý sản phẩm**: CRUD sản phẩm với hỗ trợ gói thuê bao
- **Xác thực & Phân quyền**: JWT authentication, role-based access control
- **Thống kê báo cáo**: Dashboard với các chỉ số quan trọng

## 📋 Yêu cầu

- Node.js >= 18.0.0
- MongoDB >= 6.0
- npm hoặc yarn

## 🛠️ Cài đặt

### 1. Clone repository
```bash
git clone <repository-url>
cd pika-robot-ladi
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Cấu hình môi trường
```bash
cp .env.example .env
```

Chỉnh sửa file `.env`:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/pika_robot_orders
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

### 4. Khởi động MongoDB
```bash
# macOS với Homebrew
brew services start mongodb-community

# Hoặc sử dụng Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 5. Seed dữ liệu mẫu (tùy chọn)
```bash
npm run seed
```

### 6. Chạy server
```bash
# Development mode (với hot reload)
npm run dev

# Production mode
npm start
```

Server sẽ chạy tại: http://localhost:3000

## 📚 API Documentation

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Đăng ký tài khoản |
| POST | `/api/auth/login` | Đăng nhập |
| GET | `/api/auth/me` | Lấy thông tin user hiện tại |
| PUT | `/api/auth/password` | Đổi mật khẩu |
| PUT | `/api/auth/profile` | Cập nhật profile |

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | Danh sách đơn hàng (có filter, pagination) |
| GET | `/api/orders/:id` | Chi tiết đơn hàng |
| GET | `/api/orders/code/:orderCode` | Tìm đơn theo mã |
| POST | `/api/orders` | Tạo đơn hàng mới (public) |
| PUT | `/api/orders/:id` | Cập nhật đơn hàng |
| PATCH | `/api/orders/:id/status` | Cập nhật trạng thái |
| POST | `/api/orders/:id/confirm-payment` | Xác nhận thanh toán |
| DELETE | `/api/orders/:id` | Xóa đơn hàng (admin) |
| GET | `/api/orders/stats` | Thống kê đơn hàng |

### Shipments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/shipments` | Danh sách vận đơn |
| GET | `/api/shipments/:id` | Chi tiết vận đơn |
| GET | `/api/shipments/track/:trackingNumber` | Tra cứu vận đơn (public) |
| POST | `/api/shipments` | Tạo vận đơn |
| PUT | `/api/shipments/:id` | Cập nhật vận đơn |
| PATCH | `/api/shipments/:id/status` | Cập nhật trạng thái |
| DELETE | `/api/shipments/:id` | Xóa vận đơn (admin) |

### Customers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | Danh sách khách hàng |
| GET | `/api/customers/:id` | Chi tiết khách hàng |
| GET | `/api/customers/phone/:phone` | Tìm theo SĐT |
| POST | `/api/customers` | Tạo khách hàng |
| PUT | `/api/customers/:id` | Cập nhật khách hàng |
| DELETE | `/api/customers/:id` | Xóa khách hàng (admin) |
| GET | `/api/customers/:id/orders` | Lịch sử đơn hàng |

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Danh sách sản phẩm |
| GET | `/api/products/active` | Sản phẩm đang bán (public) |
| GET | `/api/products/:id` | Chi tiết sản phẩm |
| POST | `/api/products` | Tạo sản phẩm |
| PUT | `/api/products/:id` | Cập nhật sản phẩm |
| DELETE | `/api/products/:id` | Xóa sản phẩm (admin) |
| PATCH | `/api/products/:id/toggle` | Bật/tắt sản phẩm |
| PATCH | `/api/products/:id/stock` | Cập nhật tồn kho |

## 🔐 Authentication

API sử dụng JWT Bearer token. Thêm header vào các request protected:
```
Authorization: Bearer <your_token>
```

### Roles
- **admin**: Toàn quyền
- **manager**: Quản lý đơn hàng, sản phẩm
- **staff**: Xem và xử lý đơn hàng

## 📝 Ví dụ Request

### Tạo đơn hàng từ Landing Page
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerInfo": {
      "fullName": "Nguyễn Văn A",
      "email": "nguyenvana@gmail.com",
      "phone": "0901234567"
    },
    "items": [
      {
        "productName": "Robot Pika (Kèm thuê bao 6 tháng)",
        "quantity": 1,
        "price": 2880000
      }
    ],
    "shippingAddress": {
      "fullName": "Nguyễn Văn A",
      "phone": "0901234567",
      "fullAddress": "123 Đường ABC, Quận 1, TP.HCM"
    },
    "paymentMethod": "BANK",
    "utm": {
      "source": "facebook",
      "medium": "cpc",
      "campaign": "tet_2024"
    }
  }'
```

### Đăng nhập
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@pikarobot.vn",
    "password": "Admin@123"
  }'
```

## 🗂️ Cấu trúc dự án

```
pika-robot-ladi/
├── src/
│   ├── config/
│   │   └── database.js         # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── orderController.js
│   │   ├── shipmentController.js
│   │   ├── customerController.js
│   │   └── productController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication
│   │   └── errorHandler.js     # Error handling
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── Shipment.js
│   │   ├── User.js
│   │   └── index.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── shipmentRoutes.js
│   │   ├── customerRoutes.js
│   │   ├── productRoutes.js
│   │   └── index.js
│   ├── scripts/
│   │   └── seed.js             # Database seeder
│   └── server.js               # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 🔧 Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Chạy server production |
| `npm run dev` | Chạy server development (hot reload) |
| `npm run seed` | Seed dữ liệu mẫu |

## 📊 Tài khoản mẫu

Sau khi chạy `npm run seed`:

| Email | Password | Role |
|-------|----------|------|
| admin@pikarobot.vn | Admin@123 | admin |
| trangdh.mkt@stepup.edu.vn | Staff@123 | staff |
| tupv.mkt@stepup.edu.vn | Staff@123 | staff |

## 🚢 Deploy

### Heroku
```bash
heroku create pika-robot-api
heroku config:set MONGODB_URI=<your-mongodb-uri>
heroku config:set JWT_SECRET=<your-secret>
git push heroku main
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📄 License

MIT License
