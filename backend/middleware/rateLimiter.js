// Simple in-memory login limiter: 10 failures per email + IP in 15 minutes.
// Good enough for a course project; a production app would use Redis.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 10;
const attempts = new Map();

export function loginLimiter(req, res, next) {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const key = `${req.ip}:${email}`;
  const now = Date.now();
  const record = attempts.get(key);

  if (!record || now - record.startedAt > WINDOW_MS) {
    attempts.set(key, { startedAt: now, fails: 1 });
    return next();
  }
  if (record.fails >= MAX_FAILS) {
    return res.status(429).json({ ok: false, error: 'Too many login attempts. Try again in 15 minutes.' });
  }
  record.fails += 1;
  return next();
}
