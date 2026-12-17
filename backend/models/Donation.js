import mongoose from 'mongoose';
import { FOOD_TYPE_IDS } from '../utils/rules.js';
import { jsonOptions } from '../utils/toJSON.js';

const { Schema } = mongoose;

const donationSchema = new Schema({
  donorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  foodType: { type: String, enum: FOOD_TYPE_IDS, required: true },
  foodName: { type: String, required: true },
  servings: { type: Number, required: true, min: 1, max: 5000 },
  expiryTime: { type: Date, required: true },
  pickupAddress: { type: String, required: true },
  pickupWindow: { type: String, required: true },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['posted', 'claimed', 'picked_up', 'delivered', 'expired'], default: 'posted' },
  isFlagged: { type: Boolean, default: false },
  distanceKm: { type: Number, default: 2.4 },
  createdAt: { type: Date, default: Date.now },
}, { toJSON: jsonOptions() });

export default mongoose.model('Donation', donationSchema);
