import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { notifyAdmins } from '../utils/notify.js';
import { cleanText, LIMITS, passwordError, SELF_SIGNUP_ROLES, validEmail } from '../utils/rules.js';
import { publicUser } from '../utils/serialize.js';

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax', // works with the Vite dev proxy and blocks cross-site sends
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

/** POST /api/auth/register — self-signup is only donor or receiver, and starts unverified. */
export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body || {};
    if (!SELF_SIGNUP_ROLES.includes(role)) return res.status(400).json({ ok: false, error: 'Choose Donor or Receiver.' });
    if (cleanText(name, LIMITS.name).length < 2) return res.status(400).json({ ok: false, error: 'Please enter your name or organization.' });
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    if (!validEmail(cleanEmail)) return res.status(400).json({ ok: false, error: 'Enter a valid email address.' });
    const pwError = passwordError(password);
    if (pwError) return res.status(400).json({ ok: false, error: pwError });
    if (await User.exists({ email: cleanEmail })) return res.status(409).json({ ok: false, error: 'An account with this email already exists.' });

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({ name: cleanText(name, LIMITS.name), email: cleanEmail, passwordHash, role });
    await notifyAdmins(`New ${role} registered: ${user.name}.`);
    return res.status(201).json({ ok: true, user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
}

/** POST /api/auth/login — same error for unknown email and wrong password. */
export async function login(req, res, next) {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    if (!email || !password) return res.status(400).json({ ok: false, error: 'Email and password are required.' });

    const user = await User.findOne({ email }).select('+passwordHash');
    const correct = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!correct) return res.status(401).json({ ok: false, error: 'Incorrect email or password.' });

    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, cookieOptions());
    return res.json({ ok: true, user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
}

/** POST /api/auth/logout — dropping the cookie ends the session. */
export function logout(req, res) {
  res.clearCookie('token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
  return res.json({ ok: true });
}

/** GET /api/auth/me — protect() already loaded the safe user from the token. */
export function me(req, res) {
  return res.json({ ok: true, user: req.user });
}
