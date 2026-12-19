/* Very small in-memory rate limiter (status 429 Too Many Requests).
   Allows `max` requests per `windowMs` for each client IP. */
const { sendError } = require('./errors');

function rateLimit({ max, windowMs = 60_000 }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    const entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      return sendError(req, res, 429, 'Too many requests. Please wait a minute and try again.');
    }
    next();
  };
}

module.exports = { rateLimit };
