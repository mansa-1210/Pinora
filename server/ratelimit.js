// Simple in-memory fixed-window rate limiter. Sufficient for single-process MVP.
const buckets = new Map();

export function rateLimit({ key, limit, windowMs }) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now >= b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterMs: windowMs };
  }
  b.count += 1;
  if (b.count > limit) {
    return { allowed: false, remaining: 0, retryAfterMs: b.resetAt - now };
  }
  return { allowed: true, remaining: limit - b.count, retryAfterMs: b.resetAt - now };
}

export function resetRateLimit(key) { buckets.delete(key); }

// Express middleware factory
export function rateLimiter(name, { limit, windowMs, keyFn }) {
  return (req, res, next) => {
    const id = keyFn ? keyFn(req) : (req.ip || 'unknown');
    const r = rateLimit({ key: `${name}:${id}`, limit, windowMs });
    res.setHeader('X-RateLimit-Remaining', String(r.remaining));
    if (!r.allowed) {
      res.setHeader('Retry-After', String(Math.ceil(r.retryAfterMs / 1000)));
      return res.status(429).json({ error: 'rate_limited', message: 'Too many requests. Please try again later.' });
    }
    next();
  };
}
