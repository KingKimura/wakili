require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function seedAdmin() {
  await connectDB();

  const name = process.env.ADMIN_NAME || 'Managing Counsel';
  const email = (process.env.ADMIN_EMAIL || 'admin@lawfirm.com').toLowerCase().trim();
  const plainPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

  const passwordHash = await bcrypt.hash(plainPassword, 10);

  await User.findOneAndUpdate(
    { email },
    { name, email, passwordHash, role: 'admin' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Admin user ready: ${email}`);
  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});