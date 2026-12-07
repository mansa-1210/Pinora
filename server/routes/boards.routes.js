import { Router } from 'express';
import { db, now, newId, serializeBoard, serializePin, canViewBoard } from '../db.js';
import { requireAuth } from '../auth.js';
import { cleanStr, optionalStr, sanitizeVisibility, ValidationError } from '../validation.js';

const router = Router();

// ---- List my boards ----
router.get('/mine', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM boards WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ boards: rows.map((b) => serializeBoard(b, { viewerId: req.user.id })) });
});

// ---- Public boards for a user ----
router.get('/user/:userId', (req, res) => {
  const viewerId = req.user?.id || null;
  const rows = db.prepare("SELECT * FROM boards WHERE user_id = ? AND (visibility = 'public' OR user_id = ?) ORDER BY created_at DESC").all(req.params.userId, viewerId);
  res.json({ boards: rows.map((b) => serializeBoard(b, { viewerId })) });
});

// ---- Create board (default private) ----
router.post('/', requireAuth, (req, res) => {
  try {
    const name = cleanStr(req.body?.name, { max: 100 });
    if (!name) throw new ValidationError('Board name is required.', { name: 'required' });
    const visibility = sanitizeVisibility(String(req.body?.visibility ?? 'private'), 'private'); // DEFAULT PRIVATE
    const id = newId();
    const ts = now();
    db.prepare('INSERT INTO boards (id, user_id, name, description, visibility, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(id, req.user.id, name, optionalStr(req.body?.description, { max: 500 }), visibility, ts, ts);
    const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(id);
    res.status(201).json({ board: serializeBoard(board, { viewerId: req.user.id }) });
  } catch (e) {
    if (e instanceof ValidationError) return res.status(400).json({ error: e.code, message: e.message, fields: e.fields });
    console.error('create board error', e.message);
    res.status(500).json({ error: 'server_error', message: 'Could not create board.' });
  }
});

// ---- View board + pins ----
router.get('/:id', (req, res) => {
  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
  if (!board) return res.status(404).json({ error: 'not_found', message: 'Board not found.' });
  const viewerId = req.user?.id || null;
  if (!canViewBoard(board, viewerId)) return res.status(403).json({ error: 'forbidden', message: 'This board is private.' });
  const pins = db.prepare(`
    SELECT p.* FROM pins p JOIN board_pins bp ON bp.pin_id = p.id WHERE bp.board_id = ? ORDER BY bp.added_at DESC
  `).all(board.id);
  // Only show pins visible to viewer (public pins, or own).
  const visiblePins = pins.filter((p) => p.visibility === 'public' || (viewerId && p.user_id === viewerId));
  res.json({ board: serializeBoard(board, { viewerId }), pins: visiblePins.map((p) => serializePin(p, { viewerId })) });
});

// ---- Rename / edit board + privacy ----
router.patch('/:id', requireAuth, (req, res) => {
  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
  if (!board) return res.status(404).json({ error: 'not_found', message: 'Board not found.' });
  if (board.user_id !== req.user.id) return res.status(403).json({ error: 'forbidden', message: 'Only the owner can edit this board.' });
  try {
    const name = req.body?.name !== undefined ? cleanStr(req.body.name, { max: 100 }) : board.name;
    if (!name) throw new ValidationError('Board name is required.', { name: 'required' });
    const visibility = req.body?.visibility !== undefined ? sanitizeVisibility(String(req.body.visibility), board.visibility) : board.visibility;
    const description = req.body?.description !== undefined ? optionalStr(req.body.description, { max: 500 }) : board.description;
    db.prepare('UPDATE boards SET name=?, description=?, visibility=?, updated_at=? WHERE id=?').run(name, description, visibility, now(), board.id);
    res.json({ board: serializeBoard(db.prepare('SELECT * FROM boards WHERE id = ?').get(board.id), { viewerId: req.user.id }) });
  } catch (e) {
    if (e instanceof ValidationError) return res.status(400).json({ error: e.code, message: e.message, fields: e.fields });
    res.status(500).json({ error: 'server_error', message: 'Could not update board.' });
  }
});

// ---- Delete board (keep pins; remove membership) ----
router.delete('/:id', requireAuth, (req, res) => {
  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
  if (!board) return res.status(404).json({ error: 'not_found', message: 'Board not found.' });
  if (board.user_id !== req.user.id) return res.status(403).json({ error: 'forbidden', message: 'Only the owner can delete this board.' });
  db.prepare('DELETE FROM boards WHERE id = ?').run(board.id); // board_pins cascade; pins retained
  res.json({ ok: true });
});

// ---- Add pin to board (owner only; no duplicates) ----
router.post('/:id/pins', requireAuth, (req, res) => {
  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
  if (!board) return res.status(404).json({ error: 'not_found', message: 'Board not found.' });
  if (board.user_id !== req.user.id) return res.status(403).json({ error: 'forbidden', message: 'Only the owner can add pins to this board.' });
  const pinId = String(req.body?.pinId ?? '');
  const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(pinId);
  if (!pin) return res.status(404).json({ error: 'not_found', message: 'Pin not found.' });
  // A user can only add pins they can see; simplest safe rule: only own pins or public pins.
  if (pin.visibility !== 'public' && pin.user_id !== req.user.id) return res.status(403).json({ error: 'forbidden', message: 'Cannot add a private pin you do not own.' });
  db.prepare('INSERT OR IGNORE INTO board_pins (board_id, pin_id, added_at) VALUES (?, ?, ?)').run(board.id, pin.id, now()); // prevents duplicates
  res.json({ board: serializeBoard(board, { viewerId: req.user.id }) });
});

// ---- Remove pin from board ----
router.delete('/:id/pins/:pinId', requireAuth, (req, res) => {
  const board = db.prepare('SELECT * FROM boards WHERE id = ?').get(req.params.id);
  if (!board) return res.status(404).json({ error: 'not_found', message: 'Board not found.' });
  if (board.user_id !== req.user.id) return res.status(403).json({ error: 'forbidden', message: 'Only the owner can remove pins from this board.' });
  db.prepare('DELETE FROM board_pins WHERE board_id = ? AND pin_id = ?').run(board.id, req.params.pinId);
  res.json({ ok: true });
});

export default router;
