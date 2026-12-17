import mongoose from 'mongoose';
import { jsonOptions } from '../utils/toJSON.js';

const { Schema } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['donor', 'receiver', 'admin'], required: true },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  registrationNo: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}, { toJSON: jsonOptions() });

export default mongoose.model('User', userSchema);
