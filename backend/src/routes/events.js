import express from 'express';
import Event from '../models/Event.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/', auth, async (req, res) => {
  const { title, description, date, venue, campus, capacity, ticketTiers } = req.body;
  try {
    // Validate required fields
    if (!title || !date || !venue) {
      return res.status(400).json({ message: 'Title, date, and venue are required.' });
    }

    // Validate ticketTiers
    if (!ticketTiers || ticketTiers.length === 0) {
      return res.status(400).json({ message: 'At least one ticket tier is required.' });
    }

    // Validate each tier has required fields
    for (const tier of ticketTiers) {
      if (!tier.name || tier.price === undefined || tier.quantity === undefined) {
        return res.status(400).json({ message: 'Each tier must have name, price, and quantity.' });
      }
    }

    const event = await Event.create({
      title,
      description,
      date,
      venue,
      campus,
      capacity,
      ticketTiers: ticketTiers.map(tier => ({
        name: tier.name,
        price: Number(tier.price),
        quantity: Number(tier.quantity),
        sold: 0
      })),
      organizerId: req.user.id
    });
    res.status(201).json(event);
  } catch (error) {
    console.error('Event creation error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const events = await Event.find().populate('organizerId', 'name email');
    res.json(events);
  } catch (error) {
    console.error('Fetch events error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-events', auth, async (req, res) => {
  try {
    const events = await Event.find({ organizerId: req.user.id });
    res.json(events);
  } catch (error) {
    console.error('Fetch my events error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizerId', 'name email');
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    res.json(event);
  } catch (error) {
    console.error('Fetch event error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (event.organizerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own events.' });
    }
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted successfully.' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
