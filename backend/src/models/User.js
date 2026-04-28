import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['organizer', 'promoter', 'attendee', 'admin'],
    default: 'attendee'
  },
  campus: { type: String },
  referralCode: { type: String },
  commissionRate: { type: Number, default: 0 }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
