import crypto from 'node:crypto';
import { db, now, newId } from './db.js';
import { config } from './config.js';

const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString('hex');
  return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${derived}`;
}

export function verifyPassword(password, stored) {
  try {
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
    const [, N, r, p, salt, expected] = parts;
    const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, { N: Number(N), r: Number(r), p: Number(p) }).toString('hex');
    const a = Buffer.from(derived, 'hex');
    const b = Buffer.from(expected, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch { return false; }
}

// Constant-time-ish comparison for tokens.
function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const created = now();
  const expires = new Date(Date.now() + config.sessionTtlHours * 3600_000).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(token, userId, created, expires);
  return { token, expires };
}

export function destroySession(token) {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function destroyAllSessions(userId) {
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

export function getUserBySession(token) {
  if (!token) return null;
  const row = db.prepare('SELECT s.*, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?').get(token);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return {
    id: row.user_id,
    email: row.email,
    display_name: row.display_name,
    bio: row.bio,
    avatar_url: row.avatar_url,
    created_at: row.created_at,
    sessionToken: token,
  };
}

// ---- cookies ----
export function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

const SESSION_COOKIE = 'pinora_session';
const CSRF_COOKIE = 'pinora_csrf';

export function sessionCookieName() { return SESSION_COOKIE; }
export function csrfCookieName() { return CSRF_COOKIE; }

function cookieAttrs(maxAgeMs) {
  const parts = ['Path=/', 'SameSite=Lax', `Max-Age=${Math.floor(maxAgeMs / 1000)}`];
  if (config.secureCookies) parts.push('Secure');
  return parts.join('; ');
}

export function setSessionCookie(res, token, maxAgeMs) {
  res.append('Set-Cookie', `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; ${cookieAttrs(maxAgeMs)}`);
}
export function clearSessionCookie(res) {
  res.append('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; ${cookieAttrs(0)}; Max-Age=0`);
}
export function ensureCsrfCookie(req, res) {
  // CSRF cookie is intentionally NOT HttpOnly so the SPA can echo it back in a header.
  const cookies = parseCookies(req.headers.cookie || '');
  let token = cookies[CSRF_COOKIE];
  if (!token) {
    token = crypto.randomBytes(24).toString('hex');
    res.append('Set-Cookie', `${CSRF_COOKIE}=${token}; ${cookieAttrs(config.sessionTtlHours * 3600_000)}`);
  }
  return token;
}

// ---- middleware ----
export function authenticate(req, _res, next) {
  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[SESSION_COOKIE];
  req.user = getUserBySession(token) || null;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'authentication_required', message: 'Please log in.' });
  next();
}

// CSRF double-submit protection for state-changing requests.
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
export function csrfProtection(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  // API JSON + multipart forms: require header echoing CSRF cookie.
  const cookies = parseCookies(req.headers.cookie || '');
  const cookieToken = cookies[CSRF_COOKIE];
  const headerToken = req.headers['x-csrf-token'] || req.headers['x-xsrf-token'];
  if (!cookieToken || !headerToken || !safeEqual(cookieToken, headerToken)) {
    return res.status(403).json({ error: 'csrf_failed', message: 'CSRF token missing or invalid.' });
  }
  // SameSite=Lax + explicit origin check when Origin/Referer present.
  const origin = req.headers.origin || req.headers.referer;
  if (origin) {
    try {
      const o = new URL(origin);
      const host = req.headers.host || '';
      if (o.host !== host) return res.status(403).json({ error: 'csrf_failed', message: 'Cross-origin request blocked.' });
    } catch { /* ignore */ }
  }
  next();
}

// We set the CSRF cookie on all responses so the SPA can read it.
export function csrfCookieSetter(req, res, next) {
  ensureCsrfCookie(req, res);
  next();
}

export { safeEqual, newId };
