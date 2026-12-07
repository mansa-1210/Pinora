import { Router } from 'express';
import { db, serializePin, serializeBoard, publicUser } from '../db.js';

const router = Router();

// Basic keyword search over pins, boards, users. Public content only for anonymous; owners see own.
router.get('/', (req, res) => {
  const q = String(req.query.q ?? '').trim();
  const type = String(req.query.type ?? 'all'); // all | pins | boards | users
  const limit = Math.min(Math.max(parseInt(req.query.limit ?? '24', 10) || 24, 1), 100);
  const viewerId = req.user?.id || null;
  if (!q) return res.json({ query: '', pins: [], boards: [], users: [], total: 0 });

  const like = `%${escapeLike(q.toLowerCase())}%`;
  let pins = [], boards = [], users = [];

  if (type === 'all' || type === 'pins') {
    const rows = db.prepare(`
      SELECT * FROM pins
      WHERE (visibility = 'public' OR user_id = ?)
        AND ( lower(title) LIKE ? ESCAPE '\\' OR lower(description) LIKE ? ESCAPE '\\'
              OR lower(category) LIKE ? ESCAPE '\\' OR lower(style) LIKE ? ESCAPE '\\'
              OR lower(tags) LIKE ? ESCAPE '\\' OR lower(objects) LIKE ? ESCAPE '\\' )
      ORDER BY created_at DESC LIMIT ?
    `).all(viewerId, like, like, like, like, like, like, limit);
    pins = rows.map((p) => serializePin(p, { viewerId }));
  }
  if (type === 'all' || type === 'boards') {
    const rows = db.prepare(`
      SELECT * FROM boards
      WHERE (visibility = 'public' OR user_id = ?)
        AND ( lower(name) LIKE ? ESCAPE '\\' OR lower(description) LIKE ? ESCAPE '\\' )
      ORDER BY created_at DESC LIMIT ?
    `).all(viewerId, like, like, limit);
    boards = rows.map((b) => serializeBoard(b, { viewerId }));
  }
  if (type === 'all' || type === 'users') {
    const rows = db.prepare(`
      SELECT * FROM users
      WHERE lower(display_name) LIKE ? ESCAPE '\\' OR lower(email) LIKE ? ESCAPE '\\'
      ORDER BY created_at DESC LIMIT ?
    `).all(like, like, limit);
    // never expose email in public results
    users = rows.map((u) => publicUser(u));
  }

  res.json({ query: q, pins, boards, users, total: pins.length + boards.length + users.length });
});

// Escape LIKE wildcards in user input.
function escapeLike(s) { return s.replace(/[\\%_]/g, (c) => '\\' + c); }

export default router;
