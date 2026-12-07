import { Router } from 'express';
import { db, now, publicUser, serializePin, serializeBoard } from '../db.js';
import { requireAuth, destroyAllSessions } from '../auth.js';
import { cleanStr, optionalStr, ValidationError } from '../validation.js';

const router = Router();

// ---- Search: pins, boards, users ----
router.get('/search', (req, res) => { /* placeholder; real search is /api/search */ res.status(404).json({ error: 'not_found' }); });

// ---- Public profile ----
router.get('/:id', (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!u) return res.status(404).json({ error: 'not_found', message: 'User not found.' });
  const viewerId = req.user?.id || null;
  const pins = db.prepare('SELECT * FROM pins WHERE user_id = ? ORDER BY created_at DESC').all(u.id);
  const visiblePins = pins.filter((p) => p.visibility === 'public' || p.user_id === viewerId);
  const boards = db.prepare("SELECT * FROM boards WHERE user_id = ? AND (visibility = 'public' OR user_id = ?) ORDER BY created_at DESC").all(u.id, viewerId);
  res.json({
    user: publicUser(u),
    pins: visiblePins.map((p) => serializePin(p, { viewerId })),
    boards: boards.map((b) => serializeBoard(b, { viewerId })),
    isSelf: viewerId === u.id,
  });
});

// ---- Edit own profile ----
router.patch('/me', requireAuth, (req, res) => {
  try {
    const displayName = req.body?.displayName !== undefined ? cleanStr(req.body.displayName, { max: 80 }) : undefined;
    const bio = req.body?.bio !== undefined ? optionalStr(req.body.bio, { max: 500 }) : undefined;
    if (displayName !== undefined && !displayName) throw new ValidationError('Display name is required.', { displayName: 'required' });
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    db.prepare('UPDATE users SET display_name=?, bio=?, updated_at=? WHERE id=?')
      .run(displayName !== undefined ? displayName : u.display_name, bio !== undefined ? bio : u.bio, now(), u.id);
    res.json({ user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id)) });
  } catch (e) {
    if (e instanceof ValidationError) return res.status(400).json({ error: e.code, message: e.message, fields: e.fields });
    res.status(500).json({ error: 'server_error', message: 'Could not update profile.' });
  }
});

// ---- Delete own account (and owned data) ----
router.delete('/me', requireAuth, async (req, res) => {
  // require explicit confirmation
  if (String(req.body?.confirm ?? '') !== 'true') return res.status(400).json({ error: 'confirmation_required', message: 'Confirmation is required.' });
  const id = req.user.id;
  // delete uploaded image files
  const pins = db.prepare('SELECT image_path FROM pins WHERE user_id = ?').all(id);
  db.prepare('DELETE FROM users WHERE id = ?').run(id); // cascades sessions, pins, boards, board_pins
  for (const p of pins) { try { (await import('node:fs')).unlinkSync((await import('../images.js')).uploadPath(p.image_path)); } catch { /* ignore */ } }
  destroyAllSessions(id);
  res.clearCookie('pinora_session');
  res.json({ ok: true, deletedPins: pins.length });
});

export default router;
