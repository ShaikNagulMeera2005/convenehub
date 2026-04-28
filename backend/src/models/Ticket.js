import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  promoterReferralCode: { type: String }, // Track which promoter referred this ticket
  attendeeName: { type: String, required: true },
  attendeeAge: { type: Number, required: true },
  attendeeMobile: { type: String, required: true },
  ticketNumber: { type: String, unique: true },
  type: { type: String, enum: ['VIP', 'General', 'Premium'], required: true },
  price: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'paid', 'cancelled'], default: 'pending' },
  qrCode: { type: String },
  checkedIn: { type: Boolean, default: false }
}, { timestamps: true });

const Ticket = mongoose.model('Ticket', ticketSchema);
export default Ticket;
