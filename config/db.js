const mongoose = require('mongoose');

let memoryFallbackActive = false;

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';
    await mongoose.connect(uri);
    console.log('MongoDB Connected');
  } catch (error) {
    memoryFallbackActive = true;
    console.warn('MongoDB connection failed. Using in-memory fallback for development.');
  }
};

connectDB.isUsingMemoryFallback = () => memoryFallbackActive;

module.exports = connectDB;
