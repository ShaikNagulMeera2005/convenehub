import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  revenue: { type: Number, default: 0 },
  attendance: { type: Number, default: 0 },
  promoterPerformance: [{
    promoterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sales: { type: Number, default: 0 },
    commission: { type: Number, default: 0 }
  }]
}, { timestamps: true });

const Analytics = mongoose.model('Analytics', analyticsSchema);
export default Analytics;
