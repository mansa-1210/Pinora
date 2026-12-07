import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { tmpEnv, Client, startServer, TINY_PNG } from './helpers.js';

tmpEnv();
const { createApp } = await import('../server/app.js');

let server, baseUrl;
before(async () => { const s = await startServer(createApp()); server = s.server; baseUrl = s.baseUrl; });
after(() => server.close());

async function newClient(email) { const c = new Client(baseUrl); await c.ensureCsrf(); await c.req('/api/auth/register', { method: 'POST', body: { email, password: 'password123', displayName: 'U' } }); return c; }
async function makePin(c, title) { const fd = new FormData(); fd.append('image', new Blob([TINY_PNG], { type: 'image/png' }), 'x.png'); fd.append('approved', 'true'); fd.append('title', title); return (await c.req('/api/pins', { method: 'POST', form: fd })).json.pin; }

test('board creation defaults to PRIVATE', async () => {
  const c = await newClient('b1@example.com');
  const r = await c.req('/api/boards', { method: 'POST', body: { name: 'My board' } });
  assert.equal(r.status, 201);
  assert.equal(r.json.board.visibility, 'private'); // default private
  assert.equal(r.json.board.name, 'My board');
  // name required
  assert.equal((await c.req('/api/boards', { method: 'POST', body: { name: '' } })).status, 400);
});

test('public visibility control', async () => {
  const c = await newClient('b2@example.com');
  const r = await c.req('/api/boards', { method: 'POST', body: { name: 'Pub', visibility: 'public' } });
  assert.equal(r.json.board.visibility, 'public');
  const id = r.json.board.id;
  // toggle to private
  await c.req('/api/boards/' + id, { method: 'PATCH', body: { visibility: 'private' } });
  const view = await new Client(baseUrl).req('/api/boards/' + id);
  assert.equal(view.status, 403); // now private
});

test('privacy: private board hidden from non-owners; public board readable', async () => {
  const a = await newClient('owner@example.com');
  const priv = (await a.req('/api/boards', { method: 'POST', body: { name: 'secret' } })).json.board;
  const pub = (await a.req('/api/boards', { method: 'POST', body: { name: 'open', visibility: 'public' } })).json.board;
  const anon = new Client(baseUrl);
  assert.equal((await anon.req('/api/boards/' + priv.id)).status, 403);
  assert.equal((await anon.req('/api/boards/' + pub.id)).status, 200);
  // other user can't see private in listing
  const b = await newClient('nosy@example.com');
  const list = await b.req('/api/boards/user/' + (await a.req('/api/auth/me')).json.user.id);
  assert.ok(!list.json.boards.find((x) => x.id === priv.id));
  assert.ok(list.json.boards.find((x) => x.id === pub.id));
});

test('add/remove pins; duplicate prevention; owner-only', async () => {
  const a = await newClient('a@example.com');
  const board = (await a.req('/api/boards', { method: 'POST', body: { name: 'B', visibility: 'public' } })).json.board;
  const pin = await makePin(a, 'p');
  // add
  assert.equal((await a.req('/api/boards/' + board.id + '/pins', { method: 'POST', body: { pinId: pin.id } })).status, 200);
  // add again (duplicate) -> still once
  await a.req('/api/boards/' + board.id + '/pins', { method: 'POST', body: { pinId: pin.id } });
  let view = await new Client(baseUrl).req('/api/boards/' + board.id);
  assert.equal(view.json.pins.filter((p) => p.id === pin.id).length, 1);
  // non-owner cannot add
  const b = await newClient('b@example.com');
  assert.equal((await b.req('/api/boards/' + board.id + '/pins', { method: 'POST', body: { pinId: pin.id } })).status, 403);
  // non-owner cannot remove
  assert.equal((await b.req('/api/boards/' + board.id + '/pins/' + pin.id, { method: 'DELETE' })).status, 403);
  // owner removes
  assert.equal((await a.req('/api/boards/' + board.id + '/pins/' + pin.id, { method: 'DELETE' })).status, 200);
  view = await new Client(baseUrl).req('/api/boards/' + board.id);
  assert.equal(view.json.pins.length, 0);
});

test('rename board (owner only)', async () => {
  const a = await newClient('ren@example.com');
  const board = (await a.req('/api/boards', { method: 'POST', body: { name: 'Old' } })).json.board;
  const b = await newClient('other@example.com');
  assert.equal((await b.req('/api/boards/' + board.id, { method: 'PATCH', body: { name: 'X' } })).status, 403);
  const r = await a.req('/api/boards/' + board.id, { method: 'PATCH', body: { name: 'New name' } });
  assert.equal(r.json.board.name, 'New name');
});

test('delete board keeps pins; removes membership; owner only', async () => {
  const a = await newClient('del@example.com');
  const board = (await a.req('/api/boards', { method: 'POST', body: { name: 'B', visibility: 'public' } })).json.board;
  const pin = await makePin(a, 'kept');
  await a.req('/api/boards/' + board.id + '/pins', { method: 'POST', body: { pinId: pin.id } });
  // non-owner cannot delete
  const b = await newClient('x@example.com');
  assert.equal((await b.req('/api/boards/' + board.id, { method: 'DELETE' })).status, 403);
  // owner deletes
  assert.equal((await a.req('/api/boards/' + board.id, { method: 'DELETE' })).status, 200);
  assert.equal((await new Client(baseUrl).req('/api/boards/' + board.id)).status, 404);
  // pin retained
  assert.equal((await new Client(baseUrl).req('/api/pins/' + pin.id)).status, 200);
});
