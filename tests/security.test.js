import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sniffImageMime, validateImageBuffer, safeUploadName, UnsupportedImageError } from '../server/images.js';
import { safeSourceUrl } from '../server/db.js';
import { sanitizeTagList, sanitizeVisibility, safeSourceUrl as safeSourceUrlV } from '../server/validation.js';
import { verifyPassword, hashPassword } from '../server/auth.js';

const TINY_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

test('image magic-byte sniffing accepts real images, rejects fakes', () => {
  assert.equal(sniffImageMime(TINY_PNG), 'image/png');
  assert.equal(sniffImageMime(Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(10)])), 'image/jpeg');
  assert.equal(sniffImageMime(Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP')])), 'image/webp');
  assert.equal(sniffImageMime(Buffer.from('<html><script>alert(1)</script>')), null);
  assert.equal(sniffImageMime(Buffer.from('GIF89a....')), null);
  assert.equal(sniffImageMime(Buffer.alloc(3)), null);
  // validate rejects
  assert.throws(() => validateImageBuffer(Buffer.from('not image')), UnsupportedImageError);
  assert.throws(() => validateImageBuffer(Buffer.alloc(0)), UnsupportedImageError);
  // oversized
  assert.throws(() => validateImageBuffer(Buffer.concat([TINY_PNG, Buffer.alloc(100)]), { maxBytes: 50 }), UnsupportedImageError);
  // real png passes
  const r = validateImageBuffer(TINY_PNG); assert.equal(r.mime, 'image/png');
});

test('upload name sanitization prevents path traversal', () => {
  assert.equal(safeUploadName('../../etc/passwd'), 'passwd');
  assert.equal(safeUploadName('..\\..\\win.ini'), 'win.ini');
  assert.ok(!safeUploadName('a/b/c.png').includes('/'));
  assert.ok(!safeUploadName('a/b/c.png').includes('\\'));
  assert.ok(!safeUploadName('x.png?evil').includes('?'));
});

test('source URL allowlist blocks dangerous schemes', () => {
  assert.equal(safeSourceUrl('javascript:alert(1)'), '');
  assert.equal(safeSourceUrl('data:text/html,x'), '');
  assert.equal(safeSourceUrl('file:///etc/passwd'), '');
  assert.equal(safeSourceUrl('vbscript:x'), '');
  assert.equal(safeSourceUrl('https://example.com'), 'https://example.com/');
  assert.equal(safeSourceUrl('not a url'), '');
  assert.equal(safeSourceUrlV('javascript:x'), '');
});

test('tag sanitization strips junk + dups + caps length', () => {
  assert.deepEqual(sanitizeTagList(['A', 'a', 'b', '', '  ']), ['a', 'b']); // lowercased + deduped + blank removed
  assert.ok(sanitizeTagList(['c'.repeat(100)]).every((t) => t.length <= 40)); // length capped
  assert.equal(sanitizeVisibility('public', 'private'), 'public');
  assert.equal(sanitizeVisibility('evil', 'private'), 'private'); // default safe
});

test('password hashing scrypt salted; verify timing-safe', () => {
  const h1 = hashPassword('password123');
  const h2 = hashPassword('password123');
  assert.notEqual(h1, h2); // random salt
  assert.ok(!h1.includes('password123')); // not plaintext
  assert.ok(verifyPassword('password123', h1));
  assert.ok(!verifyPassword('wrong', h1));
  assert.ok(!verifyPassword('password123', 'scrypt$bad'));
});
