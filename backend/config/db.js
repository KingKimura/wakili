const mongoose = require('mongoose');
require('dotenv').config();

async function connectDB() {
  const MONGO_URI = process.env.MONGODB_URI;

  

  if (!MONGO_URI) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }

  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');
}

module.exports = connectDB;