import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { tmpEnv, Client, startServer } from './helpers.js';

tmpEnv();
const { createApp } = await import('../server/app.js');

let server, baseUrl;
before(async () => { const s = await startServer(createApp()); server = s.server; baseUrl = s.baseUrl; });
after(() => server.close());

async function newClient() { const c = new Client(baseUrl); await c.ensureCsrf(); return c; }

test('register creates account + logs in; rejects duplicate + invalid', async () => {
  const c = await newClient();
  const reg = await c.req('/api/auth/register', { method: 'POST', body: { email: 'a@example.com', password: 'password123', displayName: 'Alice' } });
  assert.equal(reg.status, 201);
  assert.equal(reg.json.user.displayName, 'Alice');
  assert.ok(!('password_hash' in reg.json.user));
  // me
  const me = await c.req('/api/auth/me');
  assert.equal(me.status, 200);
  assert.equal(me.json.user.displayName, 'Alice');
  // duplicate
  const dup = await newClient();
  const dupRes = await dup.req('/api/auth/register', { method: 'POST', body: { email: 'a@example.com', password: 'password123', displayName: 'X' } });
  assert.equal(dupRes.status, 409);
  // invalid email
  const bad = await newClient();
  assert.equal((await bad.req('/api/auth/register', { method: 'POST', body: { email: 'nope', password: 'password123', displayName: 'X' } })).status, 400);
  // short password
  assert.equal((await bad.req('/api/auth/register', { method: 'POST', body: { email: 'x@example.com', password: 'short', displayName: 'X' } })).status, 400);
});

test('login success + invalid credentials + logout', async () => {
  const c = await newClient();
  await c.req('/api/auth/register', { method: 'POST', body: { email: 'b@example.com', password: 'password123', displayName: 'Bob' } });
  await c.req('/api/auth/logout', { method: 'POST' });
  // after logout, not authenticated
  assert.equal((await c.req('/api/auth/me')).status, 401);
  // bad password
  const c2 = await newClient();
  assert.equal((await c2.req('/api/auth/login', { method: 'POST', body: { email: 'b@example.com', password: 'wrong' } })).status, 401);
  // good login
  const ok = await c2.req('/api/auth/login', { method: 'POST', body: { email: 'b@example.com', password: 'password123' } });
  assert.equal(ok.status, 200);
  assert.equal((await c2.req('/api/auth/me')).json.user.displayName, 'Bob');
  // logout invalidates session
  await c2.req('/api/auth/logout', { method: 'POST' });
  assert.equal((await c2.req('/api/auth/me')).status, 401);
});

test('protected routes require auth', async () => {
  const c = await newClient();
  assert.equal((await c.req('/api/boards/mine')).status, 401);
  assert.equal((await c.req('/api/boards', { method: 'POST', body: { name: 'x' } })).status, 401);
});

test('CSRF protection rejects missing token on mutating requests', async () => {
  const c = await newClient();
  await c.req('/api/auth/register', { method: 'POST', body: { email: 'csrf@example.com', password: 'password123', displayName: 'C' } });
  // craft request without CSRF header
  const res = await fetch(baseUrl + '/api/boards', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: c._cookieHeader() }, body: JSON.stringify({ name: 'x' }) });
  assert.equal(res.status, 403);
});

test('session cookie is HttpOnly', async () => {
  const c = await newClient();
  const res = await fetch(baseUrl + '/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': c.cookies['pinora_csrf'] || '', Cookie: c._cookieHeader() }, body: JSON.stringify({ email: 'h@example.com', password: 'password123', displayName: 'H' }) });
  const sc = res.headers.getSetCookie().find((s) => s.startsWith('pinora_session='));
  assert.ok(sc, 'session cookie set');
  assert.match(sc, /HttpOnly/i);
  assert.match(sc, /SameSite=Lax/i);
});

test('rate limiter blocks after limit (unit)', async () => {
  const { rateLimit } = await import('../server/ratelimit.js');
  const key = 'unit-test-' + Math.random();
  let blocked = false;
  for (let i = 0; i < 12; i++) {
    const r = rateLimit({ key, limit: 5, windowMs: 60_000 });
    if (!r.allowed) { blocked = true; break; }
  }
  assert.ok(blocked, 'should block after exceeding limit');
});
