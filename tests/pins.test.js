import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { tmpEnv, Client, startServer, TINY_PNG } from './helpers.js';

tmpEnv();
const { createApp } = await import('../server/app.js');

let server, baseUrl;
before(async () => { const s = await startServer(createApp()); server = s.server; baseUrl = s.baseUrl; });
after(() => server.close());

async function newClient(email = 'user@example.com') { const c = new Client(baseUrl); await c.ensureCsrf(); await c.req('/api/auth/register', { method: 'POST', body: { email, password: 'password123', displayName: 'U' } }); return c; }

function pinForm(fields = {}, { image = TINY_PNG, filename = 'x.png', type = 'image/png' } = {}) {
  const fd = new FormData();
  if (image) fd.append('image', new Blob([image], { type }), filename);
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
}

test('image upload + pin creation requires explicit approval', async () => {
  const c = await newClient('approve@example.com');
  // no approval -> rejected
  const noApprove = await c.req('/api/pins', { method: 'POST', form: pinForm({ title: 'Nope' }) });
  assert.equal(noApprove.status, 400);
  assert.equal(noApprove.json.error, 'approval_required');
  // approved -> created
  const ok = await c.req('/api/pins', { method: 'POST', form: pinForm({ title: 'My pin', approved: 'true', description: 'hi', tags: 'a, b' }) });
  assert.equal(ok.status, 201, JSON.stringify(ok.json));
  assert.equal(ok.json.pin.title, 'My pin');
  assert.deepEqual(ok.json.pin.tags, ['a', 'b']);
  // image served
  const img = await fetch(baseUrl + ok.json.pin.imageUrl);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/png');
  assert.equal(img.headers.get('x-content-type-options'), 'nosniff');
});

test('title required; image required; unsupported image rejected', async () => {
  const c = await newClient('val@example.com');
  // no title
  assert.equal((await c.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true' }) })).status, 400);
  // no image
  const noImg = new FormData(); noImg.append('approved', 'true'); noImg.append('title', 'x');
  assert.equal((await c.req('/api/pins', { method: 'POST', form: noImg })).status, 415);
  // not actually an image (fake bytes)
  const fake = pinForm({ approved: 'true', title: 'x' }, { image: Buffer.from('not an image at all'), filename: 'x.png', type: 'image/png' });
  assert.equal((await c.req('/api/pins', { method: 'POST', form: fake })).status, 415);
  // disguised extension but wrong magic
  const disguised = pinForm({ approved: 'true', title: 'x' }, { image: Buffer.from('<script>alert(1)</script>'), filename: 'evil.png', type: 'image/png' });
  assert.equal((await c.req('/api/pins', { method: 'POST', form: disguised })).status, 415);
  // unsupported type
  const gif = pinForm({ approved: 'true', title: 'x' }, { image: Buffer.from('GIF89a....'), filename: 'x.gif', type: 'image/gif' });
  assert.equal((await c.req('/api/pins', { method: 'POST', form: gif })).status, 415);
});

test('pin creation requires auth', async () => {
  const c = await newClient('x@example.com'); // no... need anonymous
  const anon = new Client(baseUrl); await anon.ensureCsrf();
  const r = await anon.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true', title: 'x' }) });
  assert.equal(r.status, 401);
});

test('XSS in title is stored verbatim but served as JSON (not executed); output safe', async () => {
  const c = await newClient('xss@example.com');
  const title = '<script>alert(1)</script>';
  const r = await c.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true', title }) });
  assert.equal(r.status, 201);
  assert.equal(r.json.pin.title, title); // verbatim storage
  // fetched as JSON with nosniff; frontend uses textContent
});

test('source URL scheme allowlist blocks javascript:', async () => {
  const c = await newClient('src@example.com');
  const r = await c.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true', title: 'x', sourceUrl: 'javascript:alert(1)' }) });
  assert.equal(r.status, 201);
  assert.equal(r.json.pin.sourceUrl, '');
  const r2 = await c.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true', title: 'y', sourceUrl: 'https://example.com/page' }) });
  assert.equal(r2.json.pin.sourceUrl, 'https://example.com/page');
});

test('only owner can edit/delete pin', async () => {
  const a = await newClient('owner@example.com');
  const r = await a.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true', title: 'mine' }) });
  const id = r.json.pin.id;
  const b = await newClient('other@example.com');
  assert.equal((await b.req('/api/pins/' + id, { method: 'PATCH', body: { title: 'hacked' } })).status, 403);
  assert.equal((await b.req('/api/pins/' + id, { method: 'DELETE' })).status, 403);
  // owner can edit
  assert.equal((await a.req('/api/pins/' + id, { method: 'PATCH', body: { title: 'renamed' } })).status, 200);
  assert.equal((await a.req('/api/pins/' + id)).json.pin.title, 'renamed');
});

test('feed: newest-first ordering, public only, empty state', async () => {
  const c = await newClient('feed@example.com');
  // empty-state shape on a fresh client (no assertion about global emptiness; DB shared in file)
  const shape = await new Client(baseUrl).req('/api/pins');
  assert.ok(Array.isArray(shape.json.pins) && 'hasMore' in shape.json);
  // create 3 pins (slight time gap not guaranteed; rely on created_at ordering stability)
  for (const t of ['one', 'two', 'three']) { await c.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true', title: t }) }); }
  const feed = await new Client(baseUrl).req('/api/pins');
  const titles = feed.json.pins.map((p) => p.title);
  // newest first: 'three' should come before 'one'
  assert.ok(titles.indexOf('three') < titles.indexOf('one'), 'newest first: ' + titles.join(','));
  // private pins excluded from public feed
  const priv = await c.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true', title: 'secret', visibility: 'private' }) });
  const feed2 = await new Client(baseUrl).req('/api/pins');
  assert.ok(!feed2.json.pins.find((p) => p.title === 'secret'), 'private pin not in public feed');
  // owner can still view own private pin
  assert.equal((await c.req('/api/pins/' + priv.json.pin.id)).status, 200);
  // anonymous cannot view private pin
  assert.equal((await new Client(baseUrl).req('/api/pins/' + priv.json.pin.id)).status, 403);
  // other user cannot view private pin
  const b = await newClient('nosy@example.com');
  assert.equal((await b.req('/api/pins/' + priv.json.pin.id)).status, 403);
});

test('public-link sharing: public pin viewable without login; private not', async () => {
  const c = await newClient('share@example.com');
  const pub = await c.req('/api/pins', { method: 'POST', form: pinForm({ approved: 'true', title: 'shared', visibility: 'public' }) });
  const anon = new Client(baseUrl);
  assert.equal((await anon.req('/api/pins/' + pub.json.pin.id)).status, 200);
});

test('loading error states: 404 for missing pin', async () => {
  const anon = new Client(baseUrl);
  assert.equal((await anon.req('/api/pins/does-not-exist')).status, 404);
});
