import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

fs.mkdirSync(config.dataDir, { recursive: true });
fs.mkdirSync(config.uploadDir, { recursive: true });

export const db = new DatabaseSync(config.dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  display_name  TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  bio           TEXT NOT NULL DEFAULT '',
  avatar_url    TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS pins (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  image_path   TEXT NOT NULL,
  image_mime   TEXT NOT NULL,
  image_size   INTEGER NOT NULL,
  source_url   TEXT NOT NULL DEFAULT '',
  category     TEXT NOT NULL DEFAULT '',
  tags         TEXT NOT NULL DEFAULT '[]',        -- JSON array of strings
  objects      TEXT NOT NULL DEFAULT '[]',        -- JSON array of strings
  colors       TEXT NOT NULL DEFAULT '[]',        -- JSON array of strings
  style        TEXT NOT NULL DEFAULT '',
  visibility   TEXT NOT NULL DEFAULT 'public',    -- 'public' | 'private'
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pins_user ON pins(user_id);
CREATE INDEX IF NOT EXISTS idx_pins_created ON pins(created_at);
CREATE INDEX IF NOT EXISTS idx_pins_visibility ON pins(visibility);

CREATE TABLE IF NOT EXISTS boards (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  visibility  TEXT NOT NULL DEFAULT 'private',    -- 'private' | 'public'; DEFAULT PRIVATE
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_boards_user ON boards(user_id);
CREATE INDEX IF NOT EXISTS idx_boards_visibility ON boards(visibility);

CREATE TABLE IF NOT EXISTS board_pins (
  board_id   TEXT NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  pin_id     TEXT NOT NULL REFERENCES pins(id) ON DELETE CASCADE,
  added_at   TEXT NOT NULL,
  PRIMARY KEY (board_id, pin_id)
);
CREATE INDEX IF NOT EXISTS idx_board_pins_pin ON board_pins(pin_id);
`;

db.exec(SCHEMA);

// Lightweight migration framework: track applied migrations.
db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);`);
const applied = new Set(db.prepare('SELECT version FROM schema_migrations').all().map((r) => r.version));
const migrations = [
  // Add fields introduced after initial schema. Use guards so it is idempotent.
  {
    version: 1,
    run(d) {
      const cols = d.prepare('PRAGMA table_info(pins)').all().map((c) => c.name);
      const add = (name, ddl) => { if (!cols.includes(name)) d.exec(`ALTER TABLE pins ADD COLUMN ${name} ${ddl}`); };
      add('tags', "TEXT NOT NULL DEFAULT '[]'");
      add('objects', "TEXT NOT NULL DEFAULT '[]'");
      add('colors', "TEXT NOT NULL DEFAULT '[]'");
      add('style', "TEXT NOT NULL DEFAULT ''");
      add('category', "TEXT NOT NULL DEFAULT ''");
      add('visibility', "TEXT NOT NULL DEFAULT 'public'");
    },
  },
];
for (const m of migrations) {
  if (applied.has(m.version)) continue;
  m.run(db);
  db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)').run(m.version, now());
}

export function now() { return new Date().toISOString(); }
export function newId() { return crypto.randomUUID(); }

// ---- helpers ----
export function parseJsonArray(s) {
  try { const v = JSON.parse(s); return Array.isArray(v) ? v : []; } catch { return []; }
}

export function publicUser(u) {
  if (!u) return null;
  return { id: u.id, displayName: u.display_name, bio: u.bio ?? '', avatarUrl: u.avatar_url ?? '', createdAt: u.created_at };
}

export function pinImageUrl(imagePath) {
  if (!imagePath) return '';
  const s = String(imagePath);
  if (s.startsWith('/')) return s;                 // e.g. /seed/xxx.jpg
  if (s.startsWith('seed/')) return '/' + s;       // sample images served statically
  return `/uploads/${path.basename(s)}`;           // user uploads
}

export function serializePin(p, { includeOwner = true, viewerId = null } = {}) {
  const isOwner = viewerId && p.user_id === viewerId;
  return {
    id: p.id,
    title: p.title,
    description: p.description ?? '',
    imageUrl: pinImageUrl(p.image_path),
    imageMime: p.image_mime,
    sourceUrl: safeSourceUrl(p.source_url ?? ''),
    category: p.category ?? '',
    tags: parseJsonArray(p.tags),
    objects: parseJsonArray(p.objects),
    colors: parseJsonArray(p.colors),
    style: p.style ?? '',
    visibility: p.visibility ?? 'public',
    createdAt: p.created_at,
    updatedAt: p.updated_at,
    ownerId: p.user_id,
    isOwner: !!isOwner,
    ...(includeOwner ? { owner: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(p.user_id)) } : {}),
  };
}

export function serializeBoard(b, { viewerId = null, pinCount = null } = {}) {
  return {
    id: b.id,
    name: b.name,
    description: b.description ?? '',
    visibility: b.visibility ?? 'private',
    createdAt: b.created_at,
    updatedAt: b.updated_at,
    ownerId: b.user_id,
    isOwner: !!(viewerId && b.user_id === viewerId),
    pinCount: pinCount == null
      ? db.prepare('SELECT COUNT(*) AS c FROM board_pins WHERE board_id = ?').get(b.id).c
      : pinCount,
  };
}

// Only allow http/https source links (block javascript:, data:, etc.)
export function safeSourceUrl(u) {
  if (!u) return '';
  try {
    const url = new URL(u);
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.toString();
  } catch { /* invalid */ }
  return '';
}

// ---- pin visibility ----
export function canViewPin(pin, viewerId) {
  if (!pin) return false;
  if (pin.visibility === 'public') return true;
  return !!viewerId && pin.user_id === viewerId;
}
export function canViewBoard(board, viewerId) {
  if (!board) return false;
  if (board.visibility === 'public') return true;
  return !!viewerId && board.user_id === viewerId;
}
