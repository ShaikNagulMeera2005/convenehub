import express from 'express';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import Tenant from '../models/Tenant.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  next();
};

// Platform Analytics
router.get('/platform/analytics', auth, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const totalTickets = await Ticket.countDocuments();
    const totalRevenue = (await Ticket.aggregate([
      { $group: { _id: null, total: { $sum: '$price' } } }
    ]))[0]?.total || 0;

    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    const attendeeCheckIns = await Ticket.countDocuments({ checkedIn: true });
    const attendanceRate = totalTickets > 0 ? ((attendeeCheckIns / totalTickets) * 100).toFixed(1) : 0;

    res.json({
      totalUsers,
      totalEvents,
      totalTickets,
      totalRevenue,
      usersByRole,
      attendanceRate,
      checkedInCount: attendeeCheckIns,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/users', auth, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/users/:id', auth, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user status or role (admin only)
router.put('/users/:id', auth, isAdmin, async (req, res) => {
  const { role, status } = req.body;
  try {
    const updateData = {};
    if (role && ['admin', 'organizer', 'promoter', 'attendee'].includes(role)) {
      updateData.role = role;
    }
    if (status !== undefined) {
      updateData.status = status;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    res.json({ message: 'User updated successfully.', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user (soft delete)
router.delete('/users/:id', auth, isAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'deleted' }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tenant Management - Create tenant
router.post('/tenants', auth, isAdmin, async (req, res) => {
  const { name, campus, description } = req.body;
  try {
    const tenant = await Tenant.create({
      name,
      campus,
      description,
      admins: [req.user.id]
    });
    res.status(201).json({ message: 'Tenant created successfully.', tenant });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all tenants
router.get('/tenants', auth, isAdmin, async (req, res) => {
  try {
    const tenants = await Tenant.find().populate('admins', 'name email');
    res.json(tenants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant by ID
router.get('/tenants/:id', auth, isAdmin, async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id).populate('admins', 'name email');
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update tenant
router.put('/tenants/:id', auth, isAdmin, async (req, res) => {
  const { name, campus, description, status } = req.body;
  try {
    const updateData = {};
    if (name) updateData.name = name;
    if (campus) updateData.campus = campus;
    if (description) updateData.description = description;
    if (status) updateData.status = status;

    const tenant = await Tenant.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });

    res.json({ message: 'Tenant updated successfully.', tenant });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add admin to tenant
router.post('/tenants/:id/admins', auth, isAdmin, async (req, res) => {
  const { adminId } = req.body;
  try {
    const tenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { admins: adminId } },
      { new: true }
    ).populate('admins', 'name email');

    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });
    res.json({ message: 'Admin added to tenant.', tenant });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove admin from tenant
router.delete('/tenants/:id/admins/:adminId', auth, isAdmin, async (req, res) => {
  try {
    const tenant = await Tenant.findByIdAndUpdate(
      req.params.id,
      { $pull: { admins: req.params.adminId } },
      { new: true }
    ).populate('admins', 'name email');

    if (!tenant) return res.status(404).json({ message: 'Tenant not found.' });
    res.json({ message: 'Admin removed from tenant.', tenant });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant analytics
router.get('/tenants/:id/analytics', auth, isAdmin, async (req, res) => {
  try {
    const tenantId = req.params.id;
    const events = await Event.find({ campus: tenantId }).select('_id');
    const eventIds = events.map(e => e._id);

    const ticketsInTenant = await Ticket.find({ eventId: { $in: eventIds } });
    const totalRevenue = ticketsInTenant.reduce((sum, t) => sum + t.price, 0);
    const attendance = ticketsInTenant.filter(t => t.checkedIn).length;

    res.json({
      eventCount: events.length,
      ticketCount: ticketsInTenant.length,
      totalRevenue,
      attendance,
      attendanceRate: ticketsInTenant.length > 0 ? ((attendance / ticketsInTenant.length) * 100).toFixed(1) : 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all events (admin view)
router.get('/events', auth, isAdmin, async (req, res) => {
  try {
    const events = await Event.find()
      .populate('organizerId', 'name email')
      .sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Delete event (admin only)
router.delete('/events/:id', auth, isAdmin, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    
    // Delete all tickets associated with this event
    await Ticket.deleteMany({ eventId: req.params.id });
    
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
export default router;
