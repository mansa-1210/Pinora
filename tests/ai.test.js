import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { tmpEnv, Client, startServer, TINY_PNG } from './helpers.js';

// ---- mock Ollama server ----
let mockOllama; let ollamaBaseUrl; let lastChatBody = null; let chatCalls = 0; let chatBehavior = 'ok';

const SAMPLE_ANALYSIS = {
  title: 'A cozy corner', description: 'A warmly lit sitting area with soft textures.',
  tags: ['cozy', 'interior', 'warm'], objects: ['chair', 'lamp', 'rug'],
  dominantColors: ['cream', 'walnut', 'sage'], visualStyle: 'minimalist interior photography',
  suggestedCategory: 'home decor', suggestedBoard: 'Living room ideas', uncertain: ['dominantColors'], confidence: 0.82,
};

async function startMockOllama() {
  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ models: [{ name: 'moondream:latest' }] }));
      return;
    }
    if (req.method === 'POST' && req.url === '/api/chat') {
      let data = '';
      req.on('data', (c) => { data += c; });
      req.on('end', () => {
        chatCalls++; lastChatBody = JSON.parse(data);
        if (chatBehavior === 'fail') { res.writeHead(500); res.end('boom'); return; }
        if (chatBehavior === 'garbage') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ message: { role: 'assistant', content: 'not json at all' } })); return; }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: { role: 'assistant', content: JSON.stringify(SAMPLE_ANALYSIS) } }));
      });
      return;
    }
    res.writeHead(404); res.end();
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
}

let server, baseUrl;
before(async () => {
  tmpEnv();
  const m = await startMockOllama(); mockOllama = m.server; ollamaBaseUrl = m.baseUrl;
  process.env.AI_PROVIDER = 'ollama';
  process.env.AI_BASE_URL = ollamaBaseUrl;
  process.env.AI_MODEL = 'moondream';
  const { createApp } = await import('../server/app.js');
  const s = await startServer(createApp()); server = s.server; baseUrl = s.baseUrl;
});
after(() => { server.close(); mockOllama.close(); });

async function newClient(email = 'ai@example.com') { const c = new Client(baseUrl); await c.ensureCsrf(); await c.req('/api/auth/register', { method: 'POST', body: { email, password: 'password123', displayName: 'AI' } }); return c; }
function imgForm(fields = {}) { const fd = new FormData(); fd.append('image', new Blob([TINY_PNG], { type: 'image/png' }), 'x.png'); for (const [k, v] of Object.entries(fields)) fd.append(k, v); return fd; }

test('AI status is non-secret', async () => {
  const c = await newClient('status@example.com');
  const r = await c.req('/api/ai/status');
  assert.equal(r.status, 200);
  assert.equal(r.json.enabled, true);
  assert.equal(r.json.provider, 'ollama');
  assert.ok(!JSON.stringify(r.json).match(/api.?key|AI_API_KEY/i));
  assert.ok(!('apiKey' in r.json));
});

test('AI analysis returns all 8 fields + never saves; requires auth', async () => {
  const c = await newClient('analyze@example.com');
  const before = chatCalls;
  const r = await c.req('/api/ai/analyze', { method: 'POST', form: imgForm() });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(r.json.saved, false); // nothing persisted
  const s = r.json.suggestions;
  // all 8 required outputs present
  for (const k of ['title', 'description', 'tags', 'objects', 'dominantColors', 'visualStyle', 'suggestedCategory', 'suggestedBoard']) assert.ok(k in s, 'has ' + k);
  assert.equal(s.title, 'A cozy corner');
  assert.ok(s.tags.includes('cozy'));
  assert.equal(s.suggestedBoard.name, 'Living room ideas');
  assert.ok(chatCalls > before);
  // image sent to provider as base64, no API key leaked
  assert.ok(Array.isArray(lastChatBody.messages[0].images) && lastChatBody.messages[0].images.length === 1);
  // no pin was created
  const feed = await new Client(baseUrl).req('/api/pins');
  assert.ok(!feed.json.pins.find((p) => p.title === 'A cozy corner'));

  // requires auth
  const anon = new Client(baseUrl); await anon.ensureCsrf();
  assert.equal((await anon.req('/api/ai/analyze', { method: 'POST', form: imgForm() })).status, 401);
});

test('unsupported image -> honest 415, no fabricated analysis', async () => {
  const c = await newClient('unsup@example.com');
  const fd = new FormData(); fd.append('image', new Blob([Buffer.from('definitely not an image')], { type: 'image/png' }), 'x.png');
  const r = await c.req('/api/ai/analyze', { method: 'POST', form: fd });
  assert.equal(r.status, 415);
  assert.equal(r.json.error, 'unsupported_image');
});

test('AI provider failure -> 503 + manual fallback message; nothing saved', async () => {
  const c = await newClient('fail@example.com');
  chatBehavior = 'fail';
  const r = await c.req('/api/ai/analyze', { method: 'POST', form: imgForm() });
  chatBehavior = 'ok';
  assert.equal(r.status, 503);
  assert.match(r.json.message, /manual/i);
  const feed = await new Client(baseUrl).req('/api/pins');
  assert.equal(feed.json.pins.length, 0);
});

test('unparseable model output -> blank fields, not fabricated; retry works', async () => {
  const c = await newClient('garbage@example.com');
  chatBehavior = 'garbage';
  const r = await c.req('/api/ai/analyze', { method: 'POST', form: imgForm() });
  chatBehavior = 'ok';
  assert.equal(r.status, 200);
  assert.equal(r.json.suggestions.title, '');
  assert.deepEqual(r.json.suggestions.tags, []);
  assert.match(r.json.suggestions.note, /could not be parsed/i);
  // retry
  const r2 = await c.req('/api/ai/analyze', { method: 'POST', form: imgForm() });
  assert.equal(r2.status, 200);
  assert.equal(r2.json.suggestions.title, 'A cozy corner');
});

test('AI-derived pin saved ONLY with explicit approval + approved values; regenerate does not persist', async () => {
  const c = await newClient('approve@example.com');
  // analyze (suggestions only)
  const a = await c.req('/api/ai/analyze', { method: 'POST', form: imgForm() });
  const s = a.json.suggestions;
  // not saved
  let feed = await new Client(baseUrl).req('/api/pins'); assert.equal(feed.json.pins.length, 0);
  // save requires approval
  const noAppr = await c.req('/api/pins', { method: 'POST', form: imgForm({ title: s.title }) });
  assert.equal(noAppr.status, 400);
  // save approved (user-edited values win over AI)
  const saved = await c.req('/api/pins', { method: 'POST', form: imgForm({ approved: 'true', title: 'My edited title', description: s.description, tags: s.tags.join(','), category: s.suggestedCategory }) });
  assert.equal(saved.status, 201);
  assert.equal(saved.json.pin.title, 'My edited title'); // user approval controls what is saved
  feed = await new Client(baseUrl).req('/api/pins');
  assert.ok(feed.json.pins.find((p) => p.title === 'My edited title'));
  assert.ok(!feed.json.pins.find((p) => p.title === 'A cozy corner')); // raw AI output not saved
});

test('suggested board is only a suggestion; user picks final board; no auto-save', async () => {
  const c = await newClient('board@example.com');
  const a = await c.req('/api/ai/analyze', { method: 'POST', form: imgForm() });
  assert.ok(a.json.suggestions.suggestedBoard); // suggestion present
  // no board created automatically
  const boards = await c.req('/api/boards/mine');
  assert.equal(boards.json.boards.length, 0);
});
