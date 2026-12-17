import Claim from '../models/Claim.js';
import Donation from '../models/Donation.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { notify } from '../utils/notify.js';
import { canModerate, canVerify } from '../utils/rules.js';
import { publicUser, withStringIds } from '../utils/serialize.js';

/** PATCH /api/admin/users/:id/verify — approve a donor/receiver; admins cannot be verified. */
export async function verifyUser(req, res, next) {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ ok: false, error: 'User not found.' });
    if (!canVerify(withStringIds(target), req.user)) {
      return res.status(403).json({ ok: false, error: 'Only admins can verify users, and admins cannot be changed.' });
    }
    target.isVerified = true;
    await target.save();
    await notify(target._id, 'Your account has been verified. Welcome to FoodBridge!');
    return res.json({ ok: true, user: publicUser(target) });
  } catch (err) {
    return next(err);
  }
}

/** DELETE /api/admin/users/:id/verify — reject/remove a registration. */
export async function rejectUser(req, res, next) {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ ok: false, error: 'User not found.' });
    if (!canVerify(withStringIds(target), req.user)) {
      return res.status(403).json({ ok: false, error: 'Only admins can reject users, and admins cannot be changed.' });
    }
    await Claim.deleteMany({ receiverId: target._id });
    await Notification.deleteMany({ userId: target._id });
    await target.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

/** PATCH /api/admin/donations/:id/flag — flip isFlagged so receivers cannot claim it. */
export async function toggleFlag(req, res, next) {
  try {
    if (!canModerate(req.user)) return res.status(403).json({ ok: false, error: 'Only admins can flag donations.' });
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ ok: false, error: 'Donation not found.' });
    donation.isFlagged = !donation.isFlagged;
    await donation.save();
    return res.json({ ok: true, donation });
  } catch (err) {
    return next(err);
  }
}
