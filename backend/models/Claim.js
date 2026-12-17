import mongoose from 'mongoose';
import { jsonOptions } from '../utils/toJSON.js';

const { Schema } = mongoose;

const claimSchema = new Schema({
  donationId: { type: Schema.Types.ObjectId, ref: 'Donation', required: true },
  receiverId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['claimed', 'picked_up', 'delivered', 'cancelled'], default: 'claimed' },
  claimedAt: { type: Date, default: Date.now },
  pickedUpAt: { type: Date, default: null },
  deliveredAt: { type: Date, default: null },
}, { toJSON: jsonOptions() });

export default mongoose.model('Claim', claimSchema);
