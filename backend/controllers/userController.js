import User from '../models/User.js';
import { pickProfilePatch } from '../utils/rules.js';
import { publicUser } from '../utils/serialize.js';

/** PATCH /api/users/me — only allowlisted contact fields can be changed. */
export async function updateMe(req, res, next) {
  try {
    const patch = pickProfilePatch(req.body);
    const user = await User.findByIdAndUpdate(req.user.id, patch, { new: true });
    if (!user) return res.status(404).json({ ok: false, error: 'Account not found.' });
    return res.json({ ok: true, user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
}

/** GET /api/users — admins see email too; others only get the names/contacts used by the UI. */
export async function listUsers(req, res, next) {
  try {
    const fields = req.user.role === 'admin'
      ? '_id name email role phone address registrationNo isVerified createdAt'
      : '_id name role phone address isVerified';
    const users = await User.find().select(fields).sort({ createdAt: -1 });
    return res.json({ ok: true, users: users.map(publicUser) });
  } catch (err) {
    return next(err);
  }
}
