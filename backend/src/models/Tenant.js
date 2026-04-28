import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  campus: { type: String, required: true },
  description: { type: String },
  status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
  admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  eventCount: { type: Number, default: 0 },
  userCount: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 }
}, { timestamps: true });

const Tenant = mongoose.model('Tenant', tenantSchema);
export default Tenant;
