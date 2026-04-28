import mongoose from 'mongoose';

const attendeeSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  qrCode: { type: String },
  checkInStatus: { type: Boolean, default: false }
}, { timestamps: true });

const Attendee = mongoose.model('Attendee', attendeeSchema);
export default Attendee;
