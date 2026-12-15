require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const exists = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (exists) {
    console.log('Admin already exists');
    process.exit();
  }
  const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  await User.create({ name: 'Admin', email: process.env.ADMIN_EMAIL, password: hashed, role: 'admin' });
  console.log('Admin created successfully');
  console.log('Email:', process.env.ADMIN_EMAIL);
  console.log('Password:', process.env.ADMIN_PASSWORD);
  process.exit();
};

seed();
