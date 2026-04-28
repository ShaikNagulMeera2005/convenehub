import express from 'express';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import Promoter from '../models/Promoter.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.get('/event/:id', auth, async (req, res) => {
  try {
    const eventId = req.params.id;

    // Check if the user is the organizer of this event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Only organizer can view analytics
    if (event.organizerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the event organizer can view analytics.' });
    }

    const tickets = await Ticket.find({ eventId }).populate('userId', 'name email');
    const totalRevenue = tickets.reduce((sum, ticket) => sum + ticket.price, 0);
    const attendance = tickets.filter((ticket) => ticket.checkedIn).length;
    const totalTickets = tickets.length;

    // Get promoter performance if tickets have promoter referrals
    const promoterStats = {};
    for (const ticket of tickets) {
      if (ticket.promoterReferralCode) {
        // Find promoter by referral code
        const promoter = await Promoter.findOne({ referralCode: ticket.promoterReferralCode });
        if (promoter) {
          const promoterId = promoter._id.toString();
          if (!promoterStats[promoterId]) {
            promoterStats[promoterId] = {
              promoterId,
              name: promoter.name,
              email: promoter.email,
              referralCode: promoter.referralCode,
              ticketsSold: 0,
              revenue: 0
            };
          }
          promoterStats[promoterId].ticketsSold += 1;
          promoterStats[promoterId].revenue += ticket.price;
        }
      }
    }

    res.json({
      eventId,
      totalRevenue,
      attendance,
      totalTickets,
      attendanceRate: totalTickets ? (attendance / totalTickets) * 100 : 0,
      promoterPerformance: Object.values(promoterStats)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
