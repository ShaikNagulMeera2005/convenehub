import mongoose from 'mongoose';

const ticketTierSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  sold: { type: Number, default: 0 }
});

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  organizerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  campus: { type: String },
  capacity: { type: Number },
  ticketTiers: [ticketTierSchema],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);
export default Event;
