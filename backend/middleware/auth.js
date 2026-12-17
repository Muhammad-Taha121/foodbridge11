import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { publicUser } from '../utils/serialize.js';

/** Derive the user from the signed cookie only — never from the request body. */
export async function protect(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ ok: false, error: 'Please log in first.' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ ok: false, error: 'Account not found. Please log in again.' });
    req.user = publicUser(user);
    return next();
  } catch {
    return res.status(401).json({ ok: false, error: 'Invalid or expired session. Please log in again.' });
  }
}

/** Allow only the listed roles. Use after protect(). */
export const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ ok: false, error: 'You do not have permission to do that.' });
  }
  return next();
};
