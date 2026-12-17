import User from '../models/User.js';
import Notification from '../models/Notification.js';

/** Store one in-app notification for a user. */
export async function notify(userId, message) {
  await Notification.create({ userId, message });
}

/** New registrations are announced to every admin. */
export async function notifyAdmins(message) {
  const admins = await User.find({ role: 'admin' }).select('_id');
  await Notification.insertMany(admins.map((a) => ({ userId: a._id, message })));
}
