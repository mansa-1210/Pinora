import { Router } from 'express';
import { db, now, newId, publicUser } from '../db.js';
import { hashPassword, verifyPassword, createSession, destroySession, destroyAllSessions, setSessionCookie, clearSessionCookie, requireAuth } from '../auth.js';
import { rateLimiter } from '../ratelimit.js';
import { validEmail, validPassword, cleanStr, ValidationError } from '../validation.js';
import { config } from '../config.js';

const router = Router();

router.post('/register', rateLimiter('register', { limit: config.registerRateLimit, windowMs: config.registerRateWindowMs, keyFn: (req) => req.ip || 'unknown' }), (req, res) => {
  try {
    const email = cleanStr(req.body?.email, { max: 254 }).toLowerCase();
    const password = req.body?.password ?? '';
    const displayName = cleanStr(req.body?.displayName, { max: 80 });
    if (!validEmail(email)) throw new ValidationError('Please enter a valid email address.', { email: 'invalid' });
    if (!validPassword(password)) throw new ValidationError('Password must be at least 8 characters.', { password: 'too_short' });
    if (!displayName) throw new ValidationError('Display name is required.', { displayName: 'required' });

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(409).json({ error: 'email_taken', message: 'An account with that email already exists.' });

    const id = newId();
    const ts = now();
    db.prepare('INSERT INTO users (id, email, display_name, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, email, displayName, hashPassword(password), ts, ts);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    const session = createSession(id);
    setSessionCookie(res, session.token, config.sessionTtlHours * 3600_000);
    res.status(201).json({ user: publicUser(user) });
  } catch (e) {
    if (e instanceof ValidationError) return res.status(400).json({ error: e.code, message: e.message, fields: e.fields });
    console.error('register error', e.message);
    res.status(500).json({ error: 'server_error', message: 'Could not create account.' });
  }
});

router.post('/login', rateLimiter('login', { limit: config.loginRateLimit, windowMs: config.loginRateWindowMs, keyFn: (req) => `${req.ip || 'unknown'}:${String(req.body?.email || '').toLowerCase()}` }), (req, res) => {
  try {
    const email = cleanStr(req.body?.email, { max: 254 }).toLowerCase();
    const password = req.body?.password ?? '';
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    // Uniform error to avoid user-enumeration. Timing-safe compare when possible.
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid email or password.' });
    }
    const session = createSession(user.id);
    setSessionCookie(res, session.token, config.sessionTtlHours * 3600_000);
    res.json({ user: publicUser(user) });
  } catch (e) {
    console.error('login error', e.message);
    res.status(500).json({ error: 'server_error', message: 'Could not log in.' });
  }
});

router.post('/logout', (req, res) => {
  const token = req.user?.sessionToken;
  if (token) destroySession(token);
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: publicUser(u) });
});

router.post('/logout-all', requireAuth, (req, res) => {
  destroyAllSessions(req.user.id);
  clearSessionCookie(res);
  res.json({ ok: true });
});

export default router;
