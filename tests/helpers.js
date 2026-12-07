import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export function tmpEnv() {
  const dir = mkdtempSync(path.join(tmpdir(), 'pinora-test-'));
  process.env.PINORA_DATA_DIR = dir;
  process.env.PINORA_DB_PATH = path.join(dir, 'test.sqlite');
  process.env.PINORA_UPLOAD_DIR = path.join(dir, 'uploads');
  process.env.AI_PROVIDER = process.env.AI_PROVIDER || 'none';
  process.env.PINORA_SEED = '0'; // tests control their own data
  // Relax rate limits in tests (dedicated rate-limit tests cover limiting explicitly).
  process.env.REGISTER_RATE_LIMIT = process.env.REGISTER_RATE_LIMIT || '100000';
  process.env.LOGIN_RATE_LIMIT = process.env.LOGIN_RATE_LIMIT || '100000';
  process.env.AI_RATE_LIMIT = process.env.AI_RATE_LIMIT || '100000';
  return dir;
}

// A 1x1 transparent PNG.
export const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

// minimal JPEG (1x1). Contains SOI + EOI markers + minimal structure; sniffer checks FF D8 FF and EOI.
export const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=',
  'base64'
);

// A small HTTP client with cookie + CSRF handling.
export class Client {
  constructor(baseUrl) { this.baseUrl = baseUrl; this.cookies = {}; }
  _setCookies(res) {
    const sc = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const c of sc) { const [pair] = c.split(';'); const i = pair.indexOf('='); if (i > 0) this.cookies[pair.slice(0, i)] = decodeURIComponent(pair.slice(i + 1)); }
  }
  _cookieHeader() { return Object.entries(this.cookies).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('; '); }
  async req(path, { method = 'GET', body, form, headers = {} } = {}) {
    const h = { ...headers };
    const cookie = this._cookieHeader(); if (cookie) h['Cookie'] = cookie;
    const csrf = this.cookies['pinora_csrf']; if (csrf && method !== 'GET' && method !== 'HEAD') h['X-CSRF-Token'] = csrf;
    let payload;
    if (form) { payload = form; }
    else if (body !== undefined) { h['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
    const res = await fetch(this.baseUrl + path, { method, headers: h, body: payload });
    this._setCookies(res);
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch { /* */ }
    return { status: res.status, json, text, headers: res.headers };
  }
  async ensureCsrf() { await this.req('/api/health'); }
}

export async function startServer(app) {
  const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}
