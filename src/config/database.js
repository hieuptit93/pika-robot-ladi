const mongoose = require('mongoose');

// Build Mongo URI that supports username/password + authSource when needed
const buildMongoUri = () => {
  // If full URI is provided, use it directly
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;

  // Fallback: compose from individual vars
  const user = process.env.MONGO_USERNAME || process.env.MONGO_USER;
  const pass = process.env.MONGO_PASSWORD || process.env.MONGO_PASS;
  const host = process.env.MONGO_HOST || 'localhost:27017';
  const db = process.env.MONGO_DB || 'pika';
  const authSource = process.env.MONGO_AUTH_SOURCE || 'admin';

  if (!user || !pass) {
    console.warn('⚠️ Missing MONGO_USERNAME/MONGO_PASSWORD; attempting connection without auth.');
    return `mongodb://${host}/${db}`;
  }

  return `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}/${db}?authSource=${authSource}`;
};

const connectDB = async () => {
  try {
    const mongoUri = buildMongoUri();
    const conn = await mongoose.connect(mongoUri, {
      authSource: process.env.MONGO_AUTH_SOURCE || 'admin',
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error(`❌ MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });

  } catch (error) {
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
