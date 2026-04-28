import express from 'express';
import Ticket from '../models/Ticket.js';
import Event from '../models/Event.js';
import Promoter from '../models/Promoter.js';
import auth from '../middleware/auth.js';
import { createTicketQRCode } from '../utils/generateQRCode.js';

const router = express.Router();

router.post('/purchase', auth, async (req, res) => {
  const { eventId, type, price, quantity = 1, attendeeName, attendeeAge, attendeeMobile, promoterReferralCode } = req.body;
  
  console.log('Ticket purchase request:', {
    eventId, type, price, quantity, attendeeName, attendeeAge, attendeeMobile, promoterReferralCode
  });
  
  try {
    // Validate required fields with explicit checks
    if (!attendeeName || (typeof attendeeName === 'string' && attendeeName.trim() === '')) {
      return res.status(400).json({ message: 'Attendee name is required.' });
    }
    if (!attendeeAge || isNaN(Number(attendeeAge)) || Number(attendeeAge) <= 0) {
      return res.status(400).json({ message: 'Valid attendee age is required.' });
    }
    if (!attendeeMobile || (typeof attendeeMobile === 'string' && attendeeMobile.trim() === '')) {
      return res.status(400).json({ message: 'Attendee mobile number is required.' });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (new Date(event.date) < new Date()) {
      return res.status(400).json({ message: 'Cannot purchase tickets for completed events.' });
    }

    const tier = event.ticketTiers.find((tierItem) => tierItem.name === type);
    if (!tier) return res.status(400).json({ message: 'Invalid ticket tier.' });
    if (tier.price !== price) return res.status(400).json({ message: 'Ticket price mismatch.' });
    if (tier.quantity - tier.sold < quantity) return res.status(400).json({ message: 'Not enough tickets available.' });

    // Validate promoter if referral code provided
    if (promoterReferralCode) {
      const promoter = await Promoter.findOne({ referralCode: promoterReferralCode });
      if (!promoter) {
        return res.status(400).json({ message: 'Invalid promoter referral code.' });
      }
    }

    const tickets = [];
    for (let i = 0; i < quantity; i += 1) {
      const ticket = await Ticket.create({
        eventId,
        userId: req.user.id,
        promoterReferralCode: promoterReferralCode || null,
        attendeeName,
        attendeeAge,
        attendeeMobile,
        type,
        price,
        status: 'paid'
      });
      const ticketNumber = `TKT-${ticket._id.toString().slice(-8).toUpperCase()}`;
      ticket.ticketNumber = ticketNumber;
      ticket.qrCode = await createTicketQRCode({
        ticketId: ticket._id,
        ticketNumber,
        eventId,
        eventTitle: event.title,
        eventDate: event.date,
        userId: req.user.id,
        attendeeName,
        attendeeAge,
        attendeeMobile
      });
      await ticket.save();
      tickets.push(ticket);

      // Track sale with promoter if referral code provided
      if (promoterReferralCode) {
        const promoter = await Promoter.findOne({ referralCode: promoterReferralCode });
        const commission = price * promoter.commissionRate;

        promoter.salesDetails.push({
          ticketId: ticket._id,
          eventId,
          buyerId: req.user.id,
          ticketPrice: price,
          commission,
          status: 'completed'
        });

        promoter.totalSales += 1;
        promoter.totalEarnings += commission;
        await promoter.save();
      }
    }

    tier.sold += quantity;
    await event.save();

    res.status(201).json({ tickets, message: `${quantity} ticket(s) purchased.` });
  } catch (error) {
    console.error('Purchase error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/my', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find({ userId: req.user.id }).populate('eventId', 'title date venue');
    res.json(tickets);
  } catch (error) {
    console.error('Fetch tickets error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/checkin', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });
    
    // Compare user IDs - ensure both are strings for comparison
    const ticketUserId = ticket.userId.toString();
    const currentUserId = req.user.id.toString();
    
    if (ticketUserId !== currentUserId) {
      return res.status(403).json({ message: 'You do not have permission to check in this ticket.' });
    }

    if (ticket.checkedIn) {
      return res.status(400).json({ message: 'Ticket already checked in.' });
    }

    // Use updateOne to avoid full document validation
    await Ticket.updateOne({ _id: req.params.id }, { checkedIn: true });

    // Fetch updated ticket for response
    const updatedTicket = await Ticket.findById(req.params.id);

    res.json({ message: 'Check-in successful.', ticket: updatedTicket });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
