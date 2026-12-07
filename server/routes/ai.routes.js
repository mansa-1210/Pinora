import { Router } from 'express';
import multer from 'multer';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { rateLimiter } from '../ratelimit.js';
import { validateImageBuffer, UnsupportedImageError as ImageUnsupported } from '../images.js';
import { aiStatus, analyzeImage, AiUnavailableError, UnsupportedImageError } from '../ai/index.js';
import { config } from '../config.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.aiMaxImageBytes, files: 1, fields: 50 } });

// Non-secret AI status for the client (never exposes keys).
router.get('/status', async (_req, res) => {
  try { res.json(await aiStatus()); }
  catch (e) { res.json({ enabled: false, message: 'AI status unknown.', detail: e.message }); }
});

// Run AI analysis on an uploaded image. NEVER saves anything. Returns suggestions only.
// Requires login + rate limiting. Manual fallback is always available client-side.
router.post('/analyze', requireAuth, rateLimiter('ai-analyze', { limit: config.aiRateLimit, windowMs: config.aiRateWindowMs, keyFn: (req) => req.user?.id || req.ip || 'unknown' }), upload.single('image'), async (req, res) => {
  try {
    let imageBuffer = null; let mimeType = null;

    if (req.file) {
      // validate size/format; reject unsupported images honestly
      try {
        const v = validateImageBuffer(req.file.buffer, { maxBytes: config.aiMaxImageBytes });
        imageBuffer = req.file.buffer; mimeType = v.mime;
      } catch (e) {
        if (e instanceof ImageUnsupported) return res.status(415).json({ error: 'unsupported_image', message: e.message });
        throw e;
      }
    } else if (req.body?.pinId) {
      // analyze an existing pin's image (owner or public)
      const pin = db.prepare('SELECT * FROM pins WHERE id = ?').get(String(req.body.pinId));
      if (!pin) return res.status(404).json({ error: 'not_found', message: 'Pin not found.' });
      if (pin.visibility !== 'public' && pin.user_id !== req.user.id) return res.status(403).json({ error: 'forbidden', message: 'Not allowed.' });
      const { readFile } = await import('node:fs/promises');
      const { uploadPath } = await import('../images.js');
      try { imageBuffer = await readFile(uploadPath(pin.image_path)); }
      catch { return res.status(404).json({ error: 'image_missing', message: 'Pin image not found.' }); }
      mimeType = pin.image_mime;
    } else {
      return res.status(400).json({ error: 'image_required', message: 'Provide an image to analyze.' });
    }

    // optional suggested-board context (names only, owner's boards)
    const myBoards = db.prepare('SELECT name FROM boards WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(req.user.id).map((b) => b.name);
    const analysis = await analyzeImage({ imageBuffer, mimeType, context: { existingBoards: myBoards } });
    // NOTE: nothing persisted. The client must explicitly approve and call POST /api/pins.
    res.json({ suggestions: analysis, saved: false });
  } catch (e) {
    if (e instanceof UnsupportedImageError || e.code === 'unsupported_image') return res.status(415).json({ error: 'unsupported_image', message: e.message });
    if (e instanceof AiUnavailableError || e.code === 'ai_unavailable' || e.code === 'ai_rate_limited') {
      return res.status(503).json({ error: e.code || 'ai_unavailable', message: e.message + ' Manual pin creation is still available.' });
    }
    if (e.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'file_too_large', message: 'Image exceeds size limit.' });
    console.error('ai analyze error', e.message);
    res.status(500).json({ error: 'ai_error', message: 'AI analysis failed. You can retry or enter details manually.' });
  }
});

export default router;
