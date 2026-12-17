import mongoose from 'mongoose';
import { jsonOptions } from '../utils/toJSON.js';

const { Schema } = mongoose;

const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}, { toJSON: jsonOptions() });

export default mongoose.model('Notification', notificationSchema);
