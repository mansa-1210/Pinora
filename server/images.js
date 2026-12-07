import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

// Allowed image formats (sniffed from magic bytes, not trusting client MIME/extension).
export const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const EXT_BY_MIME = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

export class UnsupportedImageError extends Error {
  constructor(message) { super(message); this.name = 'UnsupportedImageError'; this.code = 'unsupported_image'; }
}

// Sniff actual format from leading bytes. Returns canonical MIME or null.
export function sniffImageMime(buf) {
  if (!buf || buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
      buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a) return 'image/png';
  // WebP: 'RIFF' .... 'WEBP'
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

// Validate an uploaded buffer. Throws UnsupportedImageError.
export function validateImageBuffer(buf, { maxBytes = config.maxUploadBytes } = {}) {
  if (!buf || buf.length === 0) throw new UnsupportedImageError('Empty image file.');
  if (buf.length > maxBytes) throw new UnsupportedImageError(`Image exceeds size limit of ${maxBytes} bytes.`);
  const mime = sniffImageMime(buf);
  if (!mime || !ALLOWED_MIME.has(mime)) {
    throw new UnsupportedImageError('Unsupported image format. Allowed: JPEG, PNG, WebP.');
  }
  // Basic sanity: reject trivially truncated files.
  if (mime === 'image/png' && !hasPngIend(buf)) throw new UnsupportedImageError('Corrupt PNG image.');
  if (mime === 'image/jpeg' && !hasJpegEoi(buf)) throw new UnsupportedImageError('Corrupt JPEG image.');
  return { mime, size: buf.length };
}

function hasPngIend(buf) {
  // IEND chunk marker at end
  const tail = buf.subarray(Math.max(0, buf.length - 16)).toString('ascii');
  return buf.length >= 33 && tail.includes('IEND');
}
function hasJpegEoi(buf) {
  return buf[buf.length - 2] === 0xff && buf[buf.length - 1] === 0xd9;
}

// Persist a validated image to storage with a random, non-user-controlled name. Returns stored filename.
export function storeImage(buf, mime) {
  const ext = EXT_BY_MIME[mime] || '.bin';
  const name = `${crypto.randomBytes(16).toString('hex')}${ext}`;
  const dest = path.join(config.uploadDir, name);
  fs.writeFileSync(dest, buf);
  return name;
}

export function removeImage(name) {
  try { fs.unlinkSync(path.join(config.uploadDir, safeUploadName(name))); } catch { /* ignore */ }
}

// Prevent path traversal when serving uploads.
export function safeUploadName(name) {
  return path.basename(String(name)).replace(/[^a-zA-Z0-9._-]/g, '');
}

export function uploadPath(name) {
  return path.join(config.uploadDir, safeUploadName(name));
}

export function imageExists(name) { return fs.existsSync(uploadPath(name)); }
