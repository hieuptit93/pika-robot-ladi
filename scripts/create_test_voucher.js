const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Voucher = require('../src/models/Voucher');

const createVoucher = async () => {
    try {
        let mongoUri = process.env.MONGODB_URI;

        if (!mongoUri) {
            const username = process.env.MONGO_USERNAME;
            const password = process.env.MONGO_PASSWORD;
            const host = process.env.MONGO_HOST;
            const db = process.env.MONGO_DB;
            const authSource = process.env.MONGO_AUTH_SOURCE || 'admin';

            if (username && password && host && db) {
                mongoUri = `mongodb://${username}:${encodeURIComponent(password)}@${host}/${db}?authSource=${authSource}`;
            } else {
                // Fallback local
                mongoUri = 'mongodb://localhost:27017/pika-robot-landing-dev';
            }
        }

        console.log('Connecting to MongoDB...');
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const voucherCode = 'GIAM200K';

        // Xóa mã cũ nếu có để tránh lỗi duplicate
        await Voucher.deleteOne({ code: voucherCode });

        const voucher = await Voucher.create({
            code: voucherCode,
            description: 'Mã giảm giá 200k cho khách hàng mới',
            discountType: 'fixed',
            discountValue: 200000,
            minOrderValue: 0, 
            startDate: new Date(),
            endDate: new Date('2026-12-31'), // Hết hạn cuối năm 2026
            usageLimit: 100, // Giới hạn 100 lượt dùng
            isActive: true,
        });

        console.log('Voucher created successfully:');
        console.log(voucher);

    } catch (error) {
        console.error('Error creating voucher:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

createVoucher();
