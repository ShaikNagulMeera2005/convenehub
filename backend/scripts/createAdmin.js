import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import connectDB from '../src/config/db.js';
import dotenv from 'dotenv';

dotenv.config();

async function createAdminUser() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('✓ Admin user already exists:', existingAdmin.email);
      process.exit(0);
    }

    // Create default admin
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@convenehub.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
    const adminName = process.env.ADMIN_NAME || 'Admin';

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      phone: '+919876543210',
      campus: 'Admin Campus'
    });

    console.log('\n✓ Admin user created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:', adminEmail);
    console.log('Password:', adminPassword);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\nTo change these credentials, set environment variables:');
    console.log('ADMIN_EMAIL=your@email.com');
    console.log('ADMIN_PASSWORD=yourpassword');
    console.log('ADMIN_NAME=Your Name');
    console.log('\n⚠️  Change the default password in production!');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exit(1);
  }
}

createAdminUser();
