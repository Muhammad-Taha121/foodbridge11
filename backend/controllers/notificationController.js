import Notification from '../models/Notification.js';

/** GET /api/notifications — only the logged-in user's own notifications. */
export async function listNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({ ok: true, notifications });
  } catch (err) {
    return next(err);
  }
}

/** PATCH /api/notifications/read-all — mark only the caller's notifications as read. */
export async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany({ userId: req.user.id, isRead: false }, { $set: { isRead: true } });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}
