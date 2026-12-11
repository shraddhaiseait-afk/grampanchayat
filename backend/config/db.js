const mongoose = require('mongoose');

let mongoConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log('[DB] No MONGO_URI provided. Starting in Demo Persistence Mode.');
    mongoConnected = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500
    });
    mongoConnected = true;
    console.log(`[DB] MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    mongoConnected = false;
    console.warn(`[DB] MongoDB unavailable (${error.message}). Falling back to Demo Persistence Mode (JSON store).`);
    return false;
  }
};

const isMongoConnected = () => mongoConnected;

module.exports = { connectDB, isMongoConnected };
