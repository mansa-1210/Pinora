import { Router } from 'express';
import multer from 'multer';
import { db, now, newId, serializePin, canViewPin, safeSourceUrl } from '../db.js';
import { requireAuth } from '../auth.js';
import { validateImageBuffer, storeImage, removeImage, UnsupportedImageError } from '../images.js';
import { cleanStr, optionalStr, sanitizeTagList, sanitizeStringList, sanitizeColorList, sanitizeVisibility, safeSourceUrl as safeSource, ValidationError } from '../validation.js';
import { config } from '../config.js';

const router = Router();

// Memory storage; we validate + re-store ourselves with safe names. Reject oversized at multer level too.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.maxUploadBytes, files: 1, fields: 50, fieldSize: 1_000_000 } });

// ---- List feed (newest first), public pins only ----
router.get('/', (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit ?? '24', 10) || 24, 1), 100);
  const cursor = req.query.cursor ? String(req.query.cursor) : null; // ISO timestamp cursor (created_at)
  const category = req.query.category ? String(req.query.category) : null;
  const viewerId = req.user?.id || null;
  // Public Explore feed: public pins. Owners can see their own via profile/boards. Newest first.
  let rows;
  if (category) {
    if (cursor) rows = db.prepare("SELECT * FROM pins WHERE visibility = 'public' AND category = ? AND created_at < ? ORDER BY created_at DESC LIMIT ?").all(category, cursor, limit + 1);
    else rows = db.prepare("SELECT * FROM pins WHERE visibility = 'public' AND category = ? ORDER BY created_at DESC LIMIT ?").all(category, limit + 1);
  } else if (cursor) {
    rows = db.prepare("SELECT * FROM pins WHERE visibility = 'public' AND created_at < ? ORDER BY created_at DESC LIMIT ?").all(cursor, limit + 1);
  } else {
    rows = db.prepare("SELECT * FROM pins WHERE visibility = 'public' ORDER BY created_at DESC LIMIT ?").all(limit + 1);
  }
  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit);
  const nextCursor = hasMore && page.length ? page[page.length - 1].created_at : null;
  res.json({ pins: page.map((p) => serializePin(p, { viewerId })), nextCursor, hasMore });
});

// ---- Topic / category discovery ----
router.get('/topics', (req, res) => {
  const rows = db.prepare("SELECT category AS name, COUNT(*) AS count FROM pins WHERE visibility='public' AND category <> '' GROUP BY category ORDER BY count DESC, name ASC").all();
  res.json({ topics: rows });
});

// ---- Single pin ----
router.get('/:id', (req, res) => {
  const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(req.params.id);
  if (!pin) return res.status(404).json({ error: 'not_found', message: 'Pin not found.' });
  if (!canViewPin(pin, req.user?.id || null)) return res.status(403).json({ error: 'forbidden', message: 'This pin is private.' });
  const boards = db.prepare(`
    SELECT b.* FROM boards b JOIN board_pins bp ON bp.board_id = b.id WHERE bp.pin_id = ? ORDER BY b.created_at DESC
  `).all(pin.id);
  const visibleBoards = boards.filter((b) => b.visibility === 'public' || (req.user && b.user_id === req.user.id));
  res.json({ pin: serializePin(pin, { viewerId: req.user?.id || null }), boards: visibleBoards.map((b) => ({ id: b.id, name: b.name, visibility: b.visibility })) });
});

// ---- Related ideas (same category or shared tags; public; not self) ----
router.get('/:id/related', (req, res) => {
  const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(req.params.id);
  if (!pin) return res.status(404).json({ error: 'not_found', message: 'Pin not found.' });
  const viewerId = req.user?.id || null;
  if (!canViewPin(pin, viewerId)) return res.status(403).json({ error: 'forbidden', message: 'This pin is private.' });
  const limit = Math.min(Math.max(parseInt(req.query.limit ?? '12', 10) || 12, 1), 50);
  const myTags = new Set(parseJsonArraySafe(pin.tags));
  // candidates: same category OR (we filter shared tags in JS)
  const rows = db.prepare("SELECT * FROM pins WHERE id <> ? AND visibility = 'public' ORDER BY created_at DESC LIMIT 200").all(pin.id);
  const scored = rows
    .filter((r) => r.visibility === 'public')
    .map((r) => {
      const rtags = new Set(parseJsonArraySafe(r.tags));
      let score = 0;
      if (pin.category && r.category === pin.category) score += 3;
      for (const t of myTags) if (rtags.has(t)) score += 1;
      return { r, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (a.r.created_at < b.r.created_at ? 1 : -1))
    .slice(0, limit);
  // fallback: if no matches, return newest other public pins
  let related = scored.map((x) => x.r);
  if (related.length === 0) {
    related = rows.filter((r) => r.id !== pin.id).slice(0, limit);
  }
  res.json({ pins: related.map((p) => serializePin(p, { viewerId })) });
});

function parseJsonArraySafe(s) { try { const v = JSON.parse(s); return Array.isArray(v) ? v.map(String) : []; } catch { return []; } }

// ---- Create pin (multipart image + fields). Requires explicit user approval. ----
router.post('/', requireAuth, upload.single('image'), (req, res) => {
  let storedName = null;
  try {
    // Nothing is saved without explicit approval.
    const approved = String(req.body?.approved ?? '').toLowerCase();
    if (approved !== 'true' && approved !== '1' && approved !== 'yes') {
      return res.status(400).json({ error: 'approval_required', message: 'Explicit approval is required before saving. AI suggestions are never saved automatically.' });
    }
    const title = cleanStr(req.body?.title, { max: 200 });
    if (!title) throw new ValidationError('Title is required.', { title: 'required' });

    if (!req.file) throw new UnsupportedImageError('An image file is required.');
    const { mime, size } = validateImageBuffer(req.file.buffer, { maxBytes: config.maxUploadBytes });

    storedName = storeImage(req.file.buffer, mime);

    const id = newId();
    const ts = now();
    const sourceUrl = safeSource(req.body?.sourceUrl ?? '');
    const visibility = sanitizeVisibility(String(req.body?.visibility ?? 'public'), 'public');
    const tags = JSON.stringify(sanitizeTagList(parseListField(req.body?.tags)));
    const objects = JSON.stringify(sanitizeStringList(parseListField(req.body?.objects)));
    const colors = JSON.stringify(sanitizeColorList(parseListField(req.body?.colors)));
    const style = optionalStr(req.body?.style, { max: 120 });
    const category = optionalStr(req.body?.category, { max: 80 });
    const description = optionalStr(req.body?.description, { max: 2000 });

    db.prepare(`INSERT INTO pins (id, user_id, title, description, image_path, image_mime, image_size, source_url, category, tags, objects, colors, style, visibility, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, req.user.id, title, description, storedName, mime, size, sourceUrl, category, tags, objects, colors, style, visibility, ts, ts);

    // Optional board assignment
    const boardId = req.body?.boardId ? String(req.body.boardId) : null;
    if (boardId) {
      const board = db.prepare('SELECT * FROM boards WHERE id = ? AND user_id = ?').get(boardId, req.user.id);
      if (board) db.prepare('INSERT OR IGNORE INTO board_pins (board_id, pin_id, added_at) VALUES (?, ?, ?)').run(board.id, id, ts);
    }

    const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(id);
    res.status(201).json({ pin: serializePin(pin, { viewerId: req.user.id }) });
  } catch (e) {
    if (storedName) removeImage(storedName);
    if (e instanceof ValidationError) return res.status(400).json({ error: e.code, message: e.message, fields: e.fields });
    if (e instanceof UnsupportedImageError) return res.status(415).json({ error: 'unsupported_image', message: e.message });
    if (e.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'file_too_large', message: 'Image exceeds size limit.' });
    console.error('create pin error', e.message);
    res.status(500).json({ error: 'server_error', message: 'Could not create pin.' });
  }
});

// ---- Edit pin ----
router.patch('/:id', requireAuth, (req, res) => {
  const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(req.params.id);
  if (!pin) return res.status(404).json({ error: 'not_found', message: 'Pin not found.' });
  if (pin.user_id !== req.user.id) return res.status(403).json({ error: 'forbidden', message: 'Only the owner can edit this pin.' });
  try {
    const title = req.body?.title !== undefined ? cleanStr(req.body.title, { max: 200 }) : pin.title;
    if (!title) throw new ValidationError('Title is required.', { title: 'required' });
    const description = req.body?.description !== undefined ? optionalStr(req.body.description, { max: 2000 }) : pin.description;
    const sourceUrl = req.body?.sourceUrl !== undefined ? safeSource(req.body.sourceUrl) : pin.source_url;
    const visibility = req.body?.visibility !== undefined ? sanitizeVisibility(String(req.body.visibility), pin.visibility) : pin.visibility;
    const category = req.body?.category !== undefined ? optionalStr(req.body.category, { max: 80 }) : pin.category;
    const style = req.body?.style !== undefined ? optionalStr(req.body.style, { max: 120 }) : pin.style;
    const tags = req.body?.tags !== undefined ? JSON.stringify(sanitizeTagList(parseListField(req.body.tags))) : pin.tags;
    const objects = req.body?.objects !== undefined ? JSON.stringify(sanitizeStringList(parseListField(req.body.objects))) : pin.objects;
    const colors = req.body?.colors !== undefined ? JSON.stringify(sanitizeColorList(parseListField(req.body.colors))) : pin.colors;
    db.prepare(`UPDATE pins SET title=?, description=?, source_url=?, visibility=?, category=?, style=?, tags=?, objects=?, colors=?, updated_at=? WHERE id=?`)
      .run(title, description, sourceUrl, visibility, category, style, tags, objects, colors, now(), pin.id);
    res.json({ pin: serializePin(db.prepare('SELECT * FROM pins WHERE id = ?').get(pin.id), { viewerId: req.user.id }) });
  } catch (e) {
    if (e instanceof ValidationError) return res.status(400).json({ error: e.code, message: e.message, fields: e.fields });
    console.error('edit pin error', e.message);
    res.status(500).json({ error: 'server_error', message: 'Could not update pin.' });
  }
});

// ---- Delete pin ----
router.delete('/:id', requireAuth, (req, res) => {
  const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(req.params.id);
  if (!pin) return res.status(404).json({ error: 'not_found', message: 'Pin not found.' });
  if (pin.user_id !== req.user.id) return res.status(403).json({ error: 'forbidden', message: 'Only the owner can delete this pin.' });
  db.prepare('DELETE FROM pins WHERE id = ?').run(pin.id); // board_pins cascade
  removeImage(path_basename(pin.image_path));
  res.json({ ok: true });
});

function path_basename(p) { return String(p).split(/[\\/]/).pop(); }

// Accept arrays, comma strings, or JSON strings.
function parseListField(v) {
  if (v == null) return [];
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    const s = v.trim();
    if (!s) return [];
    if (s.startsWith('[')) { try { const a = JSON.parse(s); return Array.isArray(a) ? a : []; } catch { return []; } }
    return s.split(',').map((x) => x.trim()).filter(Boolean);
  }
  return [];
}

export default router;
