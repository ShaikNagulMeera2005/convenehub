import express from 'express';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import Promoter from '../models/Promoter.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Create promoter profile
router.post('/create', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'promoter') {
      return res.status(403).json({ message: 'User is not a promoter.' });
    }

    const existingPromoter = await Promoter.findOne({ userId: req.user.id });
    if (existingPromoter) {
      return res.status(400).json({ message: 'Promoter profile already exists.' });
    }

    const referralCode = `PROMO-${req.user.id.toString().slice(-8).toUpperCase()}`;
    const promoter = new Promoter({
      userId: req.user.id,
      referralCode,
      commissionRate: 0.1 // 10% default commission
    });

    await promoter.save();
    res.status(201).json({ message: 'Promoter profile created.', promoter });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Assign promoter to event with commission rate
router.post('/assign', auth, async (req, res) => {
  const { promoterEmail, eventId, commissionRate } = req.body;
  try {
    const user = await User.findById(req.user.id);
    
    // Check if user is organizer of the event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    
    // Only event organizer can assign promoters
    if (event.organizerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the event organizer can assign promoters.' });
    }

    const promoterUser = await User.findOne({ email: promoterEmail, role: 'promoter' });
    
    if (!promoterUser) {
      return res.status(404).json({ message: 'Promoter not found. Make sure the user has promoter role.' });
    }

    let promoter = await Promoter.findOne({ userId: promoterUser._id });
    if (!promoter) {
      // Create promoter profile if doesn't exist
      const referralCode = `PROMO-${promoterUser._id.toString().slice(-8).toUpperCase()}`;
      promoter = new Promoter({
        userId: promoterUser._id,
        referralCode,
        commissionRate: commissionRate || 0.1
      });
    } else {
      promoter.commissionRate = commissionRate || promoter.commissionRate;
    }

    if (!promoter.eventsAssigned.includes(eventId)) {
      promoter.eventsAssigned.push(eventId);
    }

    await promoter.save();

    res.json({
      message: 'Promoter assigned to event successfully.',
      promoter: {
        name: promoterUser.name,
        email: promoterUser.email,
        referralCode: promoter.referralCode,
        commissionRate: promoter.commissionRate,
        referralLink: `/events/${eventId}?ref=${promoter.referralCode}`
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get promoter dashboard with commission stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    if (req.user.role !== 'promoter') {
      return res.status(403).json({ message: 'Only promoters can access this.' });
    }

    const promoter = await Promoter.findOne({ userId: req.user.id })
      .populate('eventsAssigned', 'title date location')
      .populate('salesDetails.eventId', 'title date')
      .populate('salesDetails.buyerId', 'name email');

    if (!promoter) {
      return res.status(404).json({ message: 'Promoter profile not found.' });
    }

    // Calculate stats
    const totalSales = promoter.salesDetails.filter(s => s.status === 'completed').length;
    const totalCommission = promoter.salesDetails
      .filter(s => s.status === 'completed')
      .reduce((sum, s) => sum + (s.commission || 0), 0);

    const pendingCommission = promoter.salesDetails
      .filter(s => s.status === 'pending')
      .reduce((sum, s) => sum + (s.commission || 0), 0);

    res.json({
      promoter: {
        name: promoter.referralCode,
        commissionRate: promoter.commissionRate,
        eventsAssigned: promoter.eventsAssigned,
        totalSales,
        totalCommission,
        pendingCommission,
        isActive: promoter.isActive
      },
      recentSales: promoter.salesDetails.slice(-10).reverse()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Track ticket purchase with promoter referral
router.post('/track-sale', auth, async (req, res) => {
  const { ticketId, promoterReferralCode } = req.body;
  try {
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found.' });
    }

    const promoter = await Promoter.findOne({ referralCode: promoterReferralCode });
    if (!promoter) {
      return res.status(404).json({ message: 'Promoter not found.' });
    }

    // Calculate commission
    const commission = ticket.price * promoter.commissionRate;

    // Add to sales details
    const saleDetail = {
      ticketId,
      eventId: ticket.eventId,
      buyerId: ticket.userId,
      ticketPrice: ticket.price,
      commission,
      status: ticket.status === 'paid' ? 'completed' : 'pending'
    };

    promoter.salesDetails.push(saleDetail);
    promoter.totalSales += 1;

    if (saleDetail.status === 'completed') {
      promoter.totalEarnings += commission;
    }

    await promoter.save();
    ticket.promoterReferralCode = promoterReferralCode;
    await ticket.save();

    res.json({
      message: 'Sale tracked successfully.',
      commission,
      totalEarnings: promoter.totalEarnings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get promoter performance/sales
router.get('/performance/:eventId', auth, async (req, res) => {
  try {
    const { eventId } = req.params;

    const promoter = await Promoter.findOne({ userId: req.user.id });
    if (!promoter) {
      return res.status(404).json({ message: 'Promoter not found.' });
    }

    // Filter sales for specific event
    const eventSales = promoter.salesDetails.filter(
      sale => sale.eventId.toString() === eventId
    );

    const completedSales = eventSales.filter(s => s.status === 'completed');
    const totalCommission = completedSales.reduce((sum, s) => sum + (s.commission || 0), 0);
    const pendingCommission = eventSales
      .filter(s => s.status === 'pending')
      .reduce((sum, s) => sum + (s.commission || 0), 0);

    res.json({
      eventId,
      totalSales: eventSales.length,
      completedSales: completedSales.length,
      totalCommission,
      pendingCommission,
      averageTicketPrice: eventSales.length > 0
        ? eventSales.reduce((sum, s) => sum + s.ticketPrice, 0) / eventSales.length
        : 0,
      salesDetails: eventSales
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get my assignments (promoter's assigned events)
router.get('/my-assignments', auth, async (req, res) => {
  try {
    if (req.user.role !== 'promoter') {
      return res.status(403).json({ message: 'Only promoters can access this.' });
    }

    const promoter = await Promoter.findOne({ userId: req.user.id })
      .populate('eventsAssigned', 'title date location');

    if (!promoter) {
      return res.status(404).json({ message: 'Promoter profile not found.' });
    }

    res.json({
      promoter: {
        referralCode: promoter.referralCode,
        commissionRate: promoter.commissionRate,
        totalEarnings: promoter.totalEarnings,
        totalSales: promoter.totalSales
      },
      events: promoter.eventsAssigned
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get promoter sales details
router.get('/:id/sales', auth, async (req, res) => {
  try {
    const promoterId = req.params.id;
    const promoter = await Promoter.findOne({ userId: promoterId })
      .populate('salesDetails.eventId', 'title')
      .populate('salesDetails.buyerId', 'name email');

    if (!promoter) {
      return res.status(404).json({ message: 'Promoter not found.' });
    }

    res.json({
      promoter: {
        referralCode: promoter.referralCode,
        commissionRate: promoter.commissionRate,
        totalEarnings: promoter.totalEarnings,
        totalSales: promoter.totalSales
      },
      salesDetails: promoter.salesDetails
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all promoters assigned to an event (organizer only)
router.get('/event/:eventId', auth, async (req, res) => {
  try {
    const { eventId } = req.params;
    
    // Check if user is the organizer
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    
    if (event.organizerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the event organizer can view assigned promoters.' });
    }
    
    // Find all promoters assigned to this event
    const promoters = await Promoter.find({ eventsAssigned: eventId })
      .populate('userId', 'name email');
    
    res.json({
      event: {
        _id: event._id,
        title: event.title
      },
      promoters: promoters.map(p => ({
        _id: p._id,
        userId: p.userId._id,
        name: p.userId.name,
        email: p.userId.email,
        referralCode: p.referralCode,
        commissionRate: p.commissionRate,
        totalSales: p.totalSales,
        totalEarnings: p.totalEarnings
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
