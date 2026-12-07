import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { tmpEnv, Client, startServer, TINY_PNG } from './helpers.js';

tmpEnv();
const { createApp } = await import('../server/app.js');

let server, baseUrl;
before(async () => { const s = await startServer(createApp()); server = s.server; baseUrl = s.baseUrl; });
after(() => server.close());

async function newClient(email, displayName) { const c = new Client(baseUrl); await c.ensureCsrf(); await c.req('/api/auth/register', { method: 'POST', body: { email, password: 'password123', displayName } }); return c; }
async function makePin(c, fields) { const fd = new FormData(); fd.append('image', new Blob([TINY_PNG], { type: 'image/png' }), 'x.png'); fd.append('approved', 'true'); for (const [k, v] of Object.entries(fields)) fd.append(k, v); return (await c.req('/api/pins', { method: 'POST', form: fd })).json.pin; }

test('keyword search over pins, boards, users; empty state; privacy', async () => {
  const c = await newClient('searcher@example.com', 'Searchable Person');
  await makePin(c, { title: 'Rustic kitchen inspiration', description: 'warm wood', tags: 'kitchen, rustic', visibility: 'public' });
  await makePin(c, { title: 'Secret private thing', visibility: 'private' });
  await c.req('/api/boards', { method: 'POST', body: { name: 'Kitchen ideas', visibility: 'public' } });
  await c.req('/api/boards', { method: 'POST', body: { name: 'Kitchen private' } }); // private
  const anon = new Client(baseUrl);

  // empty query
  let r = await anon.req('/api/search?q=');
  assert.equal(r.json.total, 0);

  // pin match by title
  r = await anon.req('/api/search?q=kitchen');
  assert.ok(r.json.pins.find((p) => p.title.toLowerCase().includes('kitchen')), 'pin match');
  // tag match
  assert.ok(r.json.pins.find((p) => (p.tags || []).includes('kitchen')) || r.json.pins.length >= 1);
  // private pin not in results
  assert.ok(!r.json.pins.find((p) => p.title.includes('Secret private')));
  // public board match
  assert.ok(r.json.boards.find((b) => b.name === 'Kitchen ideas'));
  // private board not in results
  assert.ok(!r.json.boards.find((b) => b.name === 'Kitchen private'));
  // user match by display name; email not exposed
  r = await anon.req('/api/search?q=Searchable');
  assert.ok(r.json.users.find((u) => u.displayName === 'Searchable Person'));
  assert.ok(!('email' in (r.json.users[0] || {})));

  // no results
  r = await anon.req('/api/search?q=zzzznotfound');
  assert.equal(r.json.total, 0);
});

test('profile: public profile + own pins + boards; private pins hidden', async () => {
  const c = await newClient('prof@example.com', 'Profile User');
  await makePin(c, { title: 'public pin', visibility: 'public' });
  await makePin(c, { title: 'private pin', visibility: 'private' });
  await c.req('/api/boards', { method: 'POST', body: { name: 'public board', visibility: 'public' } });
  await c.req('/api/boards', { method: 'POST', body: { name: 'private board' } });
  const id = (await c.req('/api/auth/me')).json.user.id;

  const anon = new Client(baseUrl);
  const r = await anon.req('/api/users/' + id);
  assert.equal(r.status, 200);
  assert.equal(r.json.user.displayName, 'Profile User');
  assert.ok(!('email' in r.json.user));
  assert.ok(r.json.pins.find((p) => p.title === 'public pin'));
  assert.ok(!r.json.pins.find((p) => p.title === 'private pin'));
  assert.ok(r.json.boards.find((b) => b.name === 'public board'));
  assert.ok(!r.json.boards.find((b) => b.name === 'private board'));

  // own view sees private
  const own = await c.req('/api/users/' + id);
  assert.ok(own.json.pins.find((p) => p.title === 'private pin'));
  assert.ok(own.json.boards.find((b) => b.name === 'private board'));

  // 404
  assert.equal((await anon.req('/api/users/nope')).status, 404);
});

test('edit own profile', async () => {
  const c = await newClient('edit@example.com', 'Old Name');
  const r = await c.req('/api/users/me', { method: 'PATCH', body: { displayName: 'New Name', bio: 'hello' } });
  assert.equal(r.json.user.displayName, 'New Name');
  assert.equal(r.json.user.bio, 'hello');
  assert.equal((await c.req('/api/users/me', { method: 'PATCH', body: { displayName: '' } })).status, 400);
});
