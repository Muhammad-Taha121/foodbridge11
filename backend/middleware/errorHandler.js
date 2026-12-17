/** Last-resort handler for unexpected errors. Expected errors are sent directly by controllers. */
export default function errorHandler(err, req, res, next) {
  if (err.name === 'CastError') return res.status(400).json({ ok: false, error: 'Invalid id.' });
  if (err.code === 11000) return res.status(409).json({ ok: false, error: 'That value is already in use.' });
  console.error('Request failed:', err.name, err.message);
  return res.status(500).json({ ok: false, error: 'Something went wrong on the server.' });
}
