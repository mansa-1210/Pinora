import crypto from 'node:crypto';
import { db, now, newId } from './db.js';
import { SEED_CREATORS, SEED_PINS } from './seed-data.js';
import { hashPassword } from './auth.js';

// Seed sample content if the database has no users. Idempotent.
// Seeded pins reference local sample images at /seed/<id>.jpg (appropriately licensed; see public/seed/ATTRIBUTION.md).
export function seedIfEmpty() {
  const flag = (process.env.PINORA_SEED ?? '').toLowerCase();
  if (flag === '0' || flag === 'false' || flag === 'no' || flag === 'off') return false;
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (userCount > 0) return false;

  // deterministic sample user ids (not real accounts; no usable password login for seeds)
  const idByKey = {};
  const ts = now();
  const insertUser = db.prepare('INSERT INTO users (id, email, display_name, password_hash, bio, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  for (const c of SEED_CREATORS) {
    const id = `seed-${c.key}`;
    idByKey[c.key] = id;
    // random unusable password hash; seed accounts cannot be logged into with a known password
    insertUser.run(id, c.email, c.displayName, hashPassword(crypto.randomBytes(32).toString('hex')), c.bio, ts, ts);
  }

  const insertPin = db.prepare(`INSERT INTO pins (id, user_id, title, description, image_path, image_mime, image_size, source_url, category, tags, objects, colors, style, visibility, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertBoard = db.prepare('INSERT INTO boards (id, user_id, name, description, visibility, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const insertBoardPin = db.prepare('INSERT OR IGNORE INTO board_pins (board_id, pin_id, added_at) VALUES (?, ?, ?)');

  // staggered timestamps so newest-first ordering is deterministic
  let i = 0;
  const boardIdByKey = {};
  for (const p of SEED_PINS) {
    const pinId = `seed-${p.id}`;
    const createdAt = new Date(Date.now() - (SEED_PINS.length - i) * 60_000).toISOString();
    i++;
    insertPin.run(
      pinId, idByKey[p.creator], p.title, p.description,
      `/seed/${p.id}.jpg`, 'image/jpeg', 0, '',
      p.category, JSON.stringify(p.tags), JSON.stringify(p.objects), JSON.stringify(p.colors), p.style,
      'public', createdAt, createdAt
    );
    // per-creator board (public sample board)
    if (p.board) {
      const bKey = `${p.creator}:${p.board}`;
      if (!boardIdByKey[bKey]) {
        const bid = `seed-board-${crypto.randomBytes(4).toString('hex')}`;
        boardIdByKey[bKey] = bid;
        insertBoard.run(bid, idByKey[p.creator], p.board, `Sample board by ${nameOf(p.creator)}`, 'public', createdAt, createdAt);
      }
      insertBoardPin.run(boardIdByKey[bKey], pinId, createdAt);
    }
  }
  return true;
}

function nameOf(key) { const c = SEED_CREATORS.find((x) => x.key === key); return c ? c.displayName : key; }
