import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import ticketRoutes from './routes/tickets.js';
import promoterRoutes from './routes/promoters.js';
import analyticsRoutes from './routes/analytics.js';
import adminRoutes from './routes/admin.js';
import User from './models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/promoters', promoterRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send({ message: 'ConveneHub backend is running.' });
});

const startServer = async () => {
  try {
    await connectDB();
    
    // Seed admin if not exists (necessary for mongodb-memory-server restarts)
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (!existingAdmin) {
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@convenehub.com';
      const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
      const adminName = process.env.ADMIN_NAME || 'Admin';
      
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        phone: '+919876543210',
        campus: 'Admin Campus'
      });
      console.log(`✓ Seeded default admin user (${adminEmail})`);
    }

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
