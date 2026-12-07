import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { config } from './config.js';
import { authenticate, csrfProtection, csrfCookieSetter } from './auth.js';
import { safeUploadName, uploadPath } from './images.js';
import { seedIfEmpty } from './seed.js';
import authRoutes from './routes/auth.routes.js';
import pinsRoutes from './routes/pins.routes.js';
import boardsRoutes from './routes/boards.routes.js';
import usersRoutes from './routes/users.routes.js';
import searchRoutes from './routes/search.routes.js';
import aiRoutes from './routes/ai.routes.js';

const publicDir = path.join(config.root, 'public');

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  try { seedIfEmpty(); } catch (e) { console.error('seed error', e.message); }

  // Security headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
    next();
  });

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(authenticate);
  app.use(csrfCookieSetter);
  app.use(csrfProtection);

  // ---- API ----
  app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'pinora' }));
  app.use('/api/auth', authRoutes);
  app.use('/api/pins', pinsRoutes);
  app.use('/api/boards', boardsRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/search', searchRoutes);
  app.use('/api/ai', aiRoutes);
  // profile edit/delete live under /api/users/me
  // (mounted after /api/users/:id GET so PATCH/DELETE /me are distinct methods)

  // ---- uploaded images (safe names, no execution, nosniff) ----
  app.get('/uploads/:name', (req, res) => {
    const name = safeUploadName(req.params.name);
    const p = uploadPath(name);
    if (!p.startsWith(config.uploadDir) || !fs.existsSync(p)) return res.status(404).end();
    // Determine type from extension; we only ever store sniffed safe types.
    const ext = path.extname(name).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    fs.createReadStream(p).pipe(res);
  });

  // ---- static SPA ----
  app.use(express.static(publicDir, { index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  // ---- error handler ----
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'file_too_large', message: 'File too large.' });
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'payload_too_large', message: 'Request too large.' });
    console.error('unhandled error', err?.message);
    res.status(500).json({ error: 'server_error', message: 'Something went wrong.' });
  });

  return app;
}
