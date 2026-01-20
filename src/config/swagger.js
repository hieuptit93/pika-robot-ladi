const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Pika Robot Order Management API',
      version: '1.0.0',
      description: `
## 🤖 Hệ thống quản lý đơn hàng Robot Pika

API Backend cho việc:
- Nhận đơn hàng từ Landing Page
- Quản lý đơn hàng và vận đơn
- Quản lý khách hàng và sản phẩm

### Authentication
API sử dụng JWT Bearer Token. Đăng nhập để lấy token, sau đó click "Authorize" và nhập:
\`\`\`
Bearer <your_token>
\`\`\`

### Tài khoản test
- **Admin**: admin@pikarobot.vn / Admin@123
- **Staff**: trangdh.mkt@stepup.edu.vn / Staff@123
      `,
      contact: {
        name: 'Pika Robot Team',
        email: 'support@pikarobot.vn',
      },
    },
    servers: [
      {
        url: 'http://localhost:8000',
        description: 'Development server',
      },
      {
        url: 'https://api.pikarobot.vn',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Nhập JWT token từ API login',
        },
      },
      schemas: {
        // Auth schemas
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'admin@pikarobot.vn',
            },
            password: {
              type: 'string',
              example: 'Admin@123',
            },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'fullName'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'newuser@example.com',
            },
            password: {
              type: 'string',
              minLength: 6,
              example: 'password123',
            },
            fullName: {
              type: 'string',
              example: 'Nguyễn Văn A',
            },
            phone: {
              type: 'string',
              example: '0901234567',
            },
            role: {
              type: 'string',
              enum: ['admin', 'manager', 'staff'],
              default: 'staff',
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            email: { type: 'string' },
            fullName: { type: 'string' },
            phone: { type: 'string' },
            role: { type: 'string' },
            isActive: { type: 'boolean' },
            lastLogin: { type: 'string', format: 'date-time' },
          },
        },

        // Customer schemas
        CustomerInfo: {
          type: 'object',
          required: ['fullName', 'phone'],
          properties: {
            fullName: {
              type: 'string',
              example: 'Nguyễn Văn A',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'customer@gmail.com',
            },
            phone: {
              type: 'string',
              example: '0901234567',
            },
          },
        },
        Address: {
          type: 'object',
          properties: {
            fullName: { type: 'string', example: 'Nguyễn Văn A' },
            phone: { type: 'string', example: '0901234567' },
            province: { type: 'string', example: 'Hà Nội' },
            district: { type: 'string', example: 'Cầu Giấy' },
            ward: { type: 'string', example: 'Dịch Vọng' },
            address: { type: 'string', example: '123 Đường ABC' },
            fullAddress: { type: 'string', example: '123 Đường ABC, Dịch Vọng, Cầu Giấy, Hà Nội' },
          },
        },
        Customer: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            fullName: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
            addresses: {
              type: 'array',
              items: { $ref: '#/components/schemas/Address' },
            },
            totalOrders: { type: 'number' },
            totalSpent: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },

        // Order schemas
        OrderItem: {
          type: 'object',
          required: ['productName', 'quantity', 'price'],
          properties: {
            product: { type: 'string', description: 'Product ID (optional)' },
            productName: { type: 'string', example: 'Robot Pika (Kèm thuê bao 6 tháng)' },
            quantity: { type: 'integer', minimum: 1, example: 1 },
            price: { type: 'number', example: 2880000 },
            subtotal: { type: 'number', example: 2880000 },
          },
        },
        UTM: {
          type: 'object',
          properties: {
            source: { type: 'string', example: 'facebook' },
            medium: { type: 'string', example: 'cpc' },
            campaign: { type: 'string', example: 'tet_2024' },
            pageUrl: { type: 'string', example: 'https://pikarobot.stepup.edu.vn/125' },
          },
        },
        CreateOrderRequest: {
          type: 'object',
          required: ['customerInfo', 'items'],
          properties: {
            customerInfo: { $ref: '#/components/schemas/CustomerInfo' },
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/OrderItem' },
              minItems: 1,
            },
            shippingAddress: { $ref: '#/components/schemas/Address' },
            billingAddress: { $ref: '#/components/schemas/Address' },
            paymentMethod: {
              type: 'string',
              enum: ['BANK', 'COD', 'MOMO', 'VNPAY', 'OTHER'],
              default: 'BANK',
            },
            customerNotes: { type: 'string' },
            utm: { $ref: '#/components/schemas/UTM' },
            childLevel: { type: 'string' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            orderCode: { type: 'string', example: 'PK202601190001' },
            customerInfo: { $ref: '#/components/schemas/CustomerInfo' },
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/OrderItem' },
            },
            totalQuantity: { type: 'integer' },
            totalAmount: { type: 'number' },
            discountAmount: { type: 'number' },
            shippingFee: { type: 'number' },
            finalAmount: { type: 'number' },
            status: {
              type: 'string',
              enum: ['open', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
            },
            paymentMethod: { type: 'string' },
            paymentStatus: {
              type: 'string',
              enum: ['pending', 'success', 'failed', 'refunded'],
            },
            paymentCode: { type: 'string' },
            paymentTime: { type: 'string', format: 'date-time' },
            shippingStatus: {
              type: 'string',
              enum: ['pending', 'ready_to_ship', 'shipping', 'delivered', 'returned', 'failed'],
            },
            shippingAddress: { $ref: '#/components/schemas/Address' },
            utm: { $ref: '#/components/schemas/UTM' },
            orderDate: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        UpdateOrderRequest: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              enum: ['open', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
            },
            paymentStatus: {
              type: 'string',
              enum: ['pending', 'success', 'failed', 'refunded'],
            },
            paymentCode: { type: 'string' },
            paymentTime: { type: 'string', format: 'date-time' },
            shippingStatus: {
              type: 'string',
              enum: ['pending', 'ready_to_ship', 'shipping', 'delivered', 'returned', 'failed'],
            },
            shippingAddress: { $ref: '#/components/schemas/Address' },
            assignedTo: { type: 'string', description: 'User ID' },
            internalNotes: { type: 'string' },
            discountAmount: { type: 'number' },
            shippingFee: { type: 'number' },
            tags: { type: 'array', items: { type: 'string' } },
          },
        },

        // Shipment schemas
        CreateShipmentRequest: {
          type: 'object',
          required: ['orderId', 'carrier', 'trackingNumber'],
          properties: {
            orderId: { type: 'string', description: 'Order ID' },
            carrier: {
              type: 'string',
              enum: ['GHTK', 'GHN', 'VNPOST', 'VIETTEL_POST', 'J&T', 'NINJAVAN', 'OTHER'],
            },
            trackingNumber: { type: 'string', example: 'GHN123456789' },
            weight: { type: 'number', description: 'Weight in grams' },
            dimensions: {
              type: 'object',
              properties: {
                length: { type: 'number' },
                width: { type: 'number' },
                height: { type: 'number' },
              },
            },
            shippingFee: { type: 'number' },
            codAmount: { type: 'number' },
            isCOD: { type: 'boolean' },
            notes: { type: 'string' },
            estimatedDeliveryDate: { type: 'string', format: 'date-time' },
          },
        },
        Shipment: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            orderCode: { type: 'string' },
            carrier: { type: 'string' },
            trackingNumber: { type: 'string' },
            status: {
              type: 'string',
              enum: ['created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned'],
            },
            recipientName: { type: 'string' },
            recipientPhone: { type: 'string' },
            recipientAddress: { type: 'string' },
            timeline: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  status: { type: 'string' },
                  description: { type: 'string' },
                  location: { type: 'string' },
                  timestamp: { type: 'string', format: 'date-time' },
                },
              },
            },
            estimatedDeliveryDate: { type: 'string', format: 'date-time' },
            actualDeliveryDate: { type: 'string', format: 'date-time' },
          },
        },

        // Product schemas
        Product: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            sku: { type: 'string' },
            description: { type: 'string' },
            category: { type: 'string', enum: ['robot', 'subscription', 'accessory', 'bundle'] },
            price: { type: 'number' },
            depositAmount: { type: 'number' },
            subscriptionMonths: { type: 'integer' },
            isActive: { type: 'boolean' },
            stock: { type: 'integer' },
          },
        },
        CreateProductRequest: {
          type: 'object',
          required: ['name', 'price'],
          properties: {
            name: { type: 'string', example: 'Robot Pika mới' },
            sku: { type: 'string', example: 'PIKA-NEW' },
            description: { type: 'string' },
            category: { type: 'string', enum: ['robot', 'subscription', 'accessory', 'bundle'] },
            price: { type: 'number', example: 2880000 },
            depositAmount: { type: 'number' },
            subscriptionMonths: { type: 'integer' },
            stock: { type: 'integer', example: 100 },
          },
        },

        // Common schemas
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            pages: { type: 'integer' },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data: { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Đăng nhập, đăng ký, quản lý tài khoản' },
      { name: 'Orders', description: 'Quản lý đơn hàng' },
      { name: 'Shipments', description: 'Quản lý vận đơn' },
      { name: 'Customers', description: 'Quản lý khách hàng' },
      { name: 'Products', description: 'Quản lý sản phẩm' },
    ],
  },
  apis: ['./src/routes/*.js', './src/docs/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = specs;
