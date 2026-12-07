// Hand-rolled validation helpers (no external dep).

export class ValidationError extends Error {
  constructor(message, fields = {}) { super(message); this.name = 'ValidationError'; this.code = 'validation_error'; this.fields = fields; }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validEmail(s) { return typeof s === 'string' && EMAIL_RE.test(s.trim()) && s.length <= 254; }

// Password policy: min length, no leading/trailing-only spaces requirement kept simple.
export function validPassword(s) { return typeof s === 'string' && s.length >= 8 && s.length <= 200; }

export function cleanStr(s, { max = 1000, min = 0 } = {}) {
  if (s == null) return '';
  const v = String(s).replace(/\u0000/g, '').trim();
  return v.slice(0, max);
}

export function requireNonEmpty(s, field, { max = 1000 } = {}) {
  const v = cleanStr(s, { max });
  if (!v) throw new ValidationError(`${field} is required.`, { [field]: 'required' });
  return v;
}

export function optionalStr(s, { max = 2000 } = {}) { return cleanStr(s, { max }); }

// Tag/category list sanitization
export function sanitizeTagList(list, { maxItems = 20, maxLen = 40 } = {}) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    const t = cleanStr(raw, { max: maxLen }).toLowerCase().replace(/\s+/g, ' ').trim();
    if (!t) continue;
    if (t.length > maxLen) continue;
    if (seen.has(t)) continue;
    seen.add(t);
    out.push(t);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function sanitizeStringList(list, { maxItems = 20, maxLen = 60 } = {}) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const raw of list) {
    const t = cleanStr(raw, { max: maxLen });
    if (!t) continue;
    out.push(t);
    if (out.length >= maxItems) break;
  }
  return out;
}

// Colors: accept common CSS-ish names or hex; we keep them as plain text labels (output-encoded in UI).
export function sanitizeColorList(list, { maxItems = 10, maxLen = 32 } = {}) { return sanitizeStringList(list, { maxItems, maxLen }); }

export function safeSourceUrl(u) {
  if (!u) return '';
  const s = String(u).trim();
  if (s.length > 2048) return '';
  try { const url = new URL(s); if (url.protocol === 'http:' || url.protocol === 'https:') return url.toString(); } catch { /* */ }
  return '';
}

export const VISIBILITY = new Set(['public', 'private']);
export function sanitizeVisibility(v, fallback = 'private') { return VISIBILITY.has(v) ? v : fallback; }
