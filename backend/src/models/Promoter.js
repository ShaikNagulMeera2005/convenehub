import mongoose from 'mongoose';

const promoterSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  referralCode: { type: String, unique: true, required: true },
  commissionRate: { type: Number, default: 0.1 }, // 10% default
  totalEarnings: { type: Number, default: 0 },
  totalSales: { type: Number, default: 0 },
  eventsAssigned: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  salesDetails: [{
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket' },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    ticketPrice: { type: Number },
    commission: { type: Number },
    status: { type: String, enum: ['completed', 'pending', 'cancelled'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
  }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const Promoter = mongoose.model('Promoter', promoterSchema);
export default Promoter;
