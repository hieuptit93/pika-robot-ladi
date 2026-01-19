/**
 * Seed script to populate the database with initial data
 * Run: node src/scripts/seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = require('../config/database');
const { User, Product, Customer, Order } = require('../models');

const seedData = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting database seed...\n');

    // Clear existing data (optional - comment out in production)
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Customer.deleteMany({}),
      Order.deleteMany({}),
    ]);

    // Create admin user
    console.log('👤 Creating admin user...');
    const adminUser = await User.create({
      email: 'admin@pikarobot.vn',
      password: 'Admin@123',
      fullName: 'Admin Pika Robot',
      phone: '0900000000',
      role: 'admin',
      isActive: true,
    });
    console.log(`   ✅ Admin created: ${adminUser.email}`);

    // Create staff users
    console.log('👥 Creating staff users...');
    const staffUsers = await User.insertMany([
      {
        email: 'trangdh.mkt@stepup.edu.vn',
        password: 'Staff@123',
        fullName: 'Đoàn Hải Trang',
        role: 'staff',
        isActive: true,
      },
      {
        email: 'tupv.mkt@stepup.edu.vn',
        password: 'Staff@123',
        fullName: 'Phạm Văn Tú',
        role: 'staff',
        isActive: true,
      },
    ]);
    console.log(`   ✅ Created ${staffUsers.length} staff users`);

    // Create products
    console.log('📦 Creating products...');
    const products = await Product.insertMany([
      {
        name: 'Robot Pika (Kèm thuê bao 6 tháng)',
        sku: 'PIKA-6M',
        description: 'Robot Pika kèm gói thuê bao 6 tháng',
        category: 'bundle',
        price: 2880000,
        subscriptionMonths: 6,
        isActive: true,
        stock: 100,
      },
      {
        name: 'Robot Pika (Thuê bao 12 tháng)',
        sku: 'PIKA-12M',
        description: 'Robot Pika kèm gói thuê bao 12 tháng',
        category: 'bundle',
        price: 3880000,
        subscriptionMonths: 12,
        isActive: true,
        stock: 100,
      },
      {
        name: 'Robot Pika (Thuê bao 18 tháng) - Cọc 50%',
        sku: 'PIKA-18M-DEP',
        description: 'Robot Pika kèm thuê bao 18 tháng, đặt cọc 50%',
        category: 'bundle',
        price: 4380000,
        depositAmount: 2190000,
        subscriptionMonths: 18,
        isActive: true,
        stock: 100,
      },
      {
        name: 'Robot Pika (Thuê bao 24 tháng) - Cọc 50%',
        sku: 'PIKA-24M-DEP',
        description: 'Robot Pika kèm thuê bao 24 tháng, đặt cọc 50%',
        category: 'bundle',
        price: 4880000,
        depositAmount: 2440000,
        subscriptionMonths: 24,
        isActive: true,
        stock: 100,
      },
      {
        name: '6 tháng thuê bao',
        sku: 'SUB-6M',
        description: 'Gói thuê bao 6 tháng',
        category: 'subscription',
        price: 0,
        subscriptionMonths: 6,
        isActive: true,
      },
      {
        name: '12 tháng thuê bao',
        sku: 'SUB-12M',
        description: 'Gói thuê bao 12 tháng',
        category: 'subscription',
        price: 0,
        subscriptionMonths: 12,
        isActive: true,
      },
    ]);
    console.log(`   ✅ Created ${products.length} products`);

    // Create sample customers
    console.log('🧑‍🤝‍🧑 Creating sample customers...');
    const customers = await Customer.insertMany([
      {
        fullName: 'Hao Ha',
        email: 'ihvnduy@yahoo.com',
        phone: '84948650559',
        addresses: [{
          fullName: 'Hao Ha',
          phone: '84948650559',
          fullAddress: 'Thôn 3, xã hải dương, tp huế, tỉnh thừa thiên huế',
          province: 'Thừa Thiên Huế',
          isDefault: true,
        }],
      },
      {
        fullName: 'Hoàng Minh Đức',
        email: 'duchm19020@gmail.com',
        phone: '904634677',
        addresses: [{
          fullName: 'Hoàng Minh Đức',
          phone: '904634677',
          fullAddress: 'Toà S2.02, Vinhomes Smart City, Tây Mỗ, Hà Nội',
          province: 'Hà Nội',
          isDefault: true,
        }],
      },
      {
        fullName: 'Nguyễn Thị Thuý',
        email: 'nguyenthuybichthai@gmail.com',
        phone: '987689895',
        addresses: [{
          fullName: 'Nguyễn Thị Thuý',
          phone: '987689895',
          fullAddress: 'Số 21 ngõ 6 Miêu Nha, Tây Mỗ, Nam Từ Liêm, Hà Nội',
          province: 'Hà Nội',
          isDefault: true,
        }],
      },
      {
        fullName: 'Phạm Ngọc Hà',
        email: 'haphamvn1001@gmail.com',
        phone: '988113116',
        addresses: [{
          fullName: 'Phạm Ngọc Hà',
          phone: '988113116',
          fullAddress: '26 Lê Lâm, phường Hạc Thành, tỉnh Thanh Hóa',
          province: 'Thanh Hóa',
          isDefault: true,
        }],
      },
    ]);
    console.log(`   ✅ Created ${customers.length} customers`);

    // Create sample orders
    console.log('📋 Creating sample orders...');
    const pikaProduct = products[0]; // Robot Pika 6 tháng

    const orders = await Order.insertMany([
      {
        orderCode: 'PK202512150001',
        customer: customers[0]._id,
        customerInfo: {
          fullName: customers[0].fullName,
          email: customers[0].email,
          phone: customers[0].phone,
        },
        items: [{
          product: pikaProduct._id,
          productName: pikaProduct.name,
          quantity: 1,
          price: 2880000,
          subtotal: 2880000,
        }],
        totalQuantity: 1,
        totalAmount: 2880000,
        finalAmount: 2880000,
        status: 'open',
        paymentMethod: 'BANK',
        paymentStatus: 'success',
        paymentCode: 'FT25349306547083',
        paymentTime: new Date('2025-12-15T15:39:33'),
        shippingStatus: 'pending',
        shippingAddress: {
          fullName: customers[0].fullName,
          phone: customers[0].phone,
          fullAddress: customers[0].addresses[0].fullAddress,
        },
        orderDate: new Date('2025-12-15T15:37:19'),
        source: 'landing_page',
      },
      {
        orderCode: 'PK202512150002',
        customer: customers[1]._id,
        customerInfo: {
          fullName: customers[1].fullName,
          email: customers[1].email,
          phone: customers[1].phone,
        },
        items: [{
          product: pikaProduct._id,
          productName: pikaProduct.name,
          quantity: 1,
          price: 2880000,
          subtotal: 2880000,
        }],
        totalQuantity: 1,
        totalAmount: 2880000,
        finalAmount: 2880000,
        status: 'open',
        paymentMethod: 'BANK',
        paymentStatus: 'success',
        paymentCode: 'FT25349530805840',
        paymentTime: new Date('2025-12-15T15:53:51'),
        shippingStatus: 'pending',
        shippingAddress: {
          fullName: customers[1].fullName,
          phone: customers[1].phone,
          fullAddress: customers[1].addresses[0].fullAddress,
        },
        orderDate: new Date('2025-12-15T15:52:58'),
        source: 'landing_page',
      },
      {
        orderCode: 'PK202512150003',
        customer: customers[2]._id,
        customerInfo: {
          fullName: customers[2].fullName,
          email: customers[2].email,
          phone: customers[2].phone,
        },
        items: [{
          product: pikaProduct._id,
          productName: pikaProduct.name,
          quantity: 1,
          price: 2880000,
          subtotal: 2880000,
        }],
        totalQuantity: 1,
        totalAmount: 2880000,
        finalAmount: 2880000,
        status: 'open',
        paymentMethod: 'BANK',
        paymentStatus: 'pending',
        shippingStatus: 'pending',
        shippingAddress: {
          fullName: customers[2].fullName,
          phone: customers[2].phone,
          fullAddress: customers[2].addresses[0].fullAddress,
        },
        utm: {
          source: 'zalo',
          medium: 'zalo',
          campaign: 'zalo',
        },
        orderDate: new Date('2025-12-15T15:52:22'),
        source: 'landing_page',
      },
      {
        orderCode: 'PK202512150004',
        customer: customers[3]._id,
        customerInfo: {
          fullName: customers[3].fullName,
          email: customers[3].email,
          phone: customers[3].phone,
        },
        items: [
          {
            product: pikaProduct._id,
            productName: pikaProduct.name,
            quantity: 2,
            price: 2880000,
            subtotal: 5760000,
          },
        ],
        totalQuantity: 2,
        totalAmount: 5760000,
        finalAmount: 5760000,
        status: 'open',
        paymentMethod: 'BANK',
        paymentStatus: 'pending',
        shippingStatus: 'pending',
        shippingAddress: {
          fullName: customers[3].fullName,
          phone: customers[3].phone,
          fullAddress: customers[3].addresses[0].fullAddress,
        },
        utm: {
          source: 'zalo',
          medium: 'zalo',
          campaign: 'zalo',
        },
        orderDate: new Date('2025-12-15T17:08:59'),
        source: 'landing_page',
      },
    ]);
    console.log(`   ✅ Created ${orders.length} orders`);

    // Update customer stats
    console.log('📊 Updating customer statistics...');
    for (const customer of customers) {
      await customer.updateStats();
    }

    console.log('\n✨ Database seeded successfully!\n');
    console.log('📌 Login credentials:');
    console.log('   Admin: admin@pikarobot.vn / Admin@123');
    console.log('   Staff: trangdh.mkt@stepup.edu.vn / Staff@123');
    console.log('   Staff: tupv.mkt@stepup.edu.vn / Staff@123\n');

  } catch (error) {
    console.error('❌ Seed error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run seed
seedData();
