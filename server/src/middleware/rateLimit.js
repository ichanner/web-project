const WINDOW_MS = 5 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 10;

const failedAttempts = new Map();

const buildKey = (req) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  return `${ip}:${email}`;
};

const getActiveEntry = (key, now) => {
  const entry = failedAttempts.get(key);
  if (!entry) return null;
  if (now >= entry.resetAt) {
    failedAttempts.delete(key);
    return null;
  }
  return entry;
};

/**
 * Limit failed login attempts to 10 per IP+email per 5 minutes (returns 429).
 */
export const loginRateLimiter = (req, res, next) => {
  const key = buildKey(req);
  const now = Date.now();
  const active = getActiveEntry(key, now);

  if (active && active.count >= MAX_FAILED_ATTEMPTS) {
    const retryAfterSec = Math.max(1, Math.ceil((active.resetAt - now) / 1000));
    res.set('Retry-After', String(retryAfterSec));
    return res.status(429).json({
      error: 'Too many failed login attempts. Please try again later.'
    });
  }

  res.on('finish', () => {
    const finishNow = Date.now();
    if (res.statusCode === 401) {
      const current = getActiveEntry(key, finishNow);
      if (!current) {
        failedAttempts.set(key, {count: 1, resetAt: finishNow + WINDOW_MS});
      } else {
        current.count += 1;
      }
    } else if (res.statusCode >= 200 && res.statusCode < 300) {
      failedAttempts.delete(key);
    }
  });

  return next();
};
