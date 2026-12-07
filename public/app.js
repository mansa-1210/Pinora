// Pinora SPA — vanilla JS, no build step. XSS-safe (textContent; no innerHTML on untrusted data).
const main = document.getElementById('main');
const headerEl = document.getElementById('site-header');
const toastEl = document.getElementById('toast');

let me = null;

// ---------- utils ----------
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v);
  }
  for (const c of children.flat()) { if (c == null || c === false) continue; el.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return el;
}
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
function cookie(name) { return document.cookie.split('; ').reduce((a, c) => { const i = c.indexOf('='); if (i < 0) return a; a[c.slice(0, i)] = decodeURIComponent(c.slice(i + 1)); return a; }, {})[name]; }
function initials(name) { return (name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || '?'; }
function nav(path) { history.pushState({}, '', path); router(); window.scrollTo(0, 0); }

async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {}; const opts = { method, headers, credentials: 'same-origin' };
  const csrf = cookie('pinora_csrf');
  if (csrf && method !== 'GET' && method !== 'HEAD') headers['X-CSRF-Token'] = csrf;
  if (form) opts.body = form; else if (body !== undefined) { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  const res = await fetch('/api' + path, opts);
  let data = null; try { data = await res.json(); } catch { data = null; }
  if (!res.ok) { const err = new Error((data && (data.message || data.error)) || `Request failed (${res.status})`); err.status = res.status; err.data = data; throw err; }
  return data;
}

let toastTimer = null;
function toast(msg, type = 'info') { toastEl.textContent = msg; toastEl.className = 'toast' + (type === 'error' ? ' toast-error' : type === 'ok' ? ' toast-ok' : ''); toastEl.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3000); }

// ---------- header ----------
function renderHeader() {
  clear(headerEl);
  const here = location.pathname;
  const navEl = h('nav', { class: 'nav', 'aria-label': 'Primary' });
  navEl.append(h('a', { class: 'brand', href: '/', onclick: (e) => { e.preventDefault(); nav('/'); } }, h('span', { class: 'mark', 'aria-hidden': 'true' }, '✦'), 'Pinora'));
  const links = h('div', { class: 'nav-links' });
  const link = (path, label) => h('a', { href: path, 'aria-current': here === path ? 'page' : null, onclick: (e) => { e.preventDefault(); nav(path); } }, label);
  links.append(link('/explore', 'Explore'));
  if (me) { links.append(link('/create', 'Create')); links.append(link('/boards', 'Boards')); }
  const right = h('div', { class: 'nav-links' });
  const sf = h('form', { class: 'search-form', role: 'search', onsubmit: (e) => { e.preventDefault(); const q = e.target.querySelector('input').value.trim(); nav('/search?q=' + encodeURIComponent(q)); } });
  sf.append(h('input', { type: 'search', name: 'q', placeholder: 'Search ideas', 'aria-label': 'Search', value: new URLSearchParams(location.search).get('q') || '' }), h('button', { class: 'btn btn-primary btn-sm', type: 'submit' }, 'Search'));
  right.append(sf);
  if (me) { right.append(link('/user/' + me.id, me.displayName)); right.append(h('button', { class: 'btn btn-sm', onclick: async () => { try { await api('/auth/logout', { method: 'POST' }); } catch { /* */ } me = null; renderHeader(); nav('/'); toast('Logged out', 'ok'); } }, 'Log out')); }
  else { right.append(link('/login', 'Log in')); right.append(h('a', { class: 'btn btn-primary btn-sm', href: '/register', onclick: (e) => { e.preventDefault(); nav('/register'); } }, 'Sign up')); }
  navEl.append(links, h('span', { class: 'nav-spacer' }), right);
  headerEl.append(navEl);
}

// ---------- states ----------
function viewLoading(msg = 'Loading…') { clear(main); main.append(h('div', { class: 'empty', role: 'status' }, h('span', { class: 'spinner' }), ' ', msg)); }
function viewError(msg, retry) { clear(main); const wrap = h('div', { class: 'section' }, h('div', { class: 'notice notice-error', role: 'alert' }, msg || 'Something went wrong.')); if (retry) wrap.append(h('button', { class: 'btn', onclick: retry }, 'Retry')); main.append(wrap); }
function emptyState(msg, actionLabel, actionHref) { const e = h('div', { class: 'empty' }, msg); if (actionLabel) { e.append(' '); e.append(h('a', { class: 'btn btn-primary btn-sm', href: actionHref, onclick: (ev) => { ev.preventDefault(); nav(actionHref); } }, actionLabel)); } return e; }
function linkEl(href, label) { return h('a', { href, onclick: (e) => { e.preventDefault(); nav(href); } }, label); }

// ---------- pin card (masonry) ----------
function pinCard(pin, { masonry = true } = {}) {
  const card = h('article', { class: 'pin-card' + (masonry ? ' masonry-item' : '') });
  const a = h('a', { class: 'pin-link', href: '/pin/' + pin.id, onclick: (e) => { e.preventDefault(); nav('/pin/' + pin.id); }, 'aria-label': pin.title || 'Pin' });
  a.append(h('div', { class: 'thumb' }, h('img', { src: pin.imageUrl, alt: pin.title || 'Pin image', loading: 'lazy', decoding: 'async' })));
  a.append(h('div', { class: 'body' }, h('p', { class: 'title', text: pin.title || 'Untitled' }),
    h('p', { class: 'meta' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, initials(pin.owner?.displayName || '')), h('span', {}, pin.owner?.displayName || ''))));
  card.append(a);
  // save action (works; prompts login if needed)
  const saveBtn = h('button', { class: 'save-btn', type: 'button', 'aria-label': 'Save ' + (pin.title || 'pin') + ' to board', onclick: (e) => { e.preventDefault(); e.stopPropagation(); quickSave(pin); } }, 'Save');
  card.append(h('div', { class: 'actions' }, saveBtn));
  return card;
}
function pinGrid(pins) { const g = h('div', { class: 'grid' }); for (const p of pins) g.append(pinCard(p, { masonry: false })); return g; }
function masonry(pins) { const m = h('div', { class: 'masonry' }); for (const p of pins) m.append(pinCard(p)); return m; }

async function quickSave(pin) {
  if (!me) { toast('Log in to save pins.', 'info'); nav('/login'); return; }
  openSaveToBoardModal(pin);
}

// ---------- landing ----------
async function viewLanding() {
  viewLoading();
  let pins = []; try { const r = await api('/pins?limit=8'); pins = r.pins; } catch { /* */ }
  clear(main);
  const heroImg = pins[0]?.imageUrl || '/seed/int-1.jpg';
  main.append(h('section', { class: 'hero' },
    h('div', {},
      h('span', { class: 'ai-badge' }, '✦ AI Pin Understanding'),
      h('h1', {}, 'Save inspiration. Organize boards. Rediscover and share.'),
      h('p', { class: 'lead' }, 'Pinora is your own visual-discovery space. Collect images into private or public boards, get AI suggestions on save — you always approve — and share what you love.'),
      h('div', { class: 'row', style: 'margin-top:1rem' },
        h('a', { class: 'btn btn-primary', href: '/explore', onclick: (e) => { e.preventDefault(); nav('/explore'); } }, 'Explore'),
        me ? h('a', { class: 'btn', href: '/create', onclick: (e) => { e.preventDefault(); nav('/create'); } }, 'Create a pin') : h('a', { class: 'btn', href: '/register', onclick: (e) => { e.preventDefault(); nav('/register'); } }, 'Sign up'))),
    h('div', { class: 'hero-art' }, h('img', { src: heroImg, alt: 'Inspiration', decoding: 'async' }))));
  main.append(h('section', { class: 'section' }, h('h2', {}, 'Recently added'), pins.length ? masonry(pins) : emptyState('No pins yet.', me ? 'Create the first pin' : 'Explore', me ? '/create' : '/explore')));
}

// ---------- explore ----------
async function viewExplore() {
  viewLoading();
  const params = new URLSearchParams(location.search);
  let activeTopic = params.get('topic') || '';
  let topics = [];
  try { topics = (await api('/pins/topics')).topics; } catch { /* */ }

  clear(main);
  main.append(h('section', { class: 'section' }, h('div', { class: 'spread' }, h('div', {}, h('h1', {}, 'Explore'), h('p', { class: 'muted' }, 'Newest first. Discover ideas across topics.')), h('span', { id: 'feed-count', class: 'muted' }))));

  // topic discovery bar
  const bar = h('div', { class: 'topic-bar', role: 'group', 'aria-label': 'Topics' });
  const chip = (label, value) => h('button', { class: 'topic-chip', type: 'button', 'aria-pressed': String(activeTopic === value), onclick: () => { activeTopic = value; nav('/explore' + (value ? '?topic=' + encodeURIComponent(value) : '')); } }, label);
  bar.append(chip('All', ''));
  for (const t of topics) bar.append(chip(t.name, t.name));
  main.append(bar);

  const grid = h('div', { class: 'masonry' });
  const status = h('div', { class: 'section', id: 'feed-status' });
  const moreWrap = h('div', { class: 'section', style: 'text-align:center' });
  main.append(grid, status, moreWrap);

  let cursor = null; let done = false; let started = false;
  async function loadMore() {
    if (done) return; const btn = document.getElementById('load-more'); if (btn) btn.disabled = true;
    clear(status); status.append(h('div', { class: 'empty', role: 'status' }, h('span', { class: 'spinner' }), ' Loading…'));
    try {
      const r = await api('/pins?limit=24' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '') + (activeTopic ? '&category=' + encodeURIComponent(activeTopic) : ''));
      for (const p of r.pins) grid.append(pinCard(p));
      cursor = r.nextCursor; done = !r.hasMore; clear(status);
      if (!started && grid.children.length === 0) status.append(emptyState('No ideas here yet.', me ? 'Create the first pin' : 'Explore', me ? '/create' : '/explore'));
      started = true; clear(moreWrap);
      const countEl = document.getElementById('feed-count'); if (countEl) countEl.textContent = grid.children.length + ' shown';
      if (done && grid.children.length > 0) moreWrap.append(h('p', { class: 'muted' }, 'You\'ve reached the end.'));
      else if (!done) moreWrap.append(h('button', { class: 'btn', id: 'load-more', onclick: loadMore }, 'Load more'));
    } catch (e) { clear(status); status.append(h('div', { class: 'notice notice-error', role: 'alert' }, 'Could not load ideas: ' + e.message)); clear(moreWrap); moreWrap.append(h('button', { class: 'btn', onclick: loadMore }, 'Retry')); }
  }
  await loadMore();
}

// ---------- auth ----------
function field(label, input, hint) { const f = h('div', { class: 'field' }, h('label', {}, label, input.hasAttribute?.('required') ? ' *' : ''), input); if (hint) f.append(h('div', { class: 'hint' }, hint)); return f; }

function viewRegister() {
  clear(main);
  const form = h('form', { class: 'form', onsubmit: async (e) => { e.preventDefault(); await doRegister(form); } });
  form.append(h('h1', {}, 'Create your Pinora account'), h('p', { class: 'muted' }, 'Save inspiration, build boards, share. Free.'));
  const err = h('div', { class: 'notice notice-error', role: 'alert', hidden: true }); form.append(err);
  form.append(field('Display name', h('input', { name: 'displayName', required: true, maxlength: '80', autocomplete: 'name' })));
  form.append(field('Email', h('input', { name: 'email', type: 'email', required: true, autocomplete: 'email' })));
  form.append(field('Password', h('input', { name: 'password', type: 'password', required: true, minlength: '8', autocomplete: 'new-password' }), 'At least 8 characters.'));
  form.append(h('div', { class: 'form-actions' }, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Sign up')));
  form.append(h('p', { class: 'muted' }, 'Already have an account? ', linkEl('/login', 'Log in')));
  main.append(form);
}
async function doRegister(form) { const err = form.querySelector('.notice-error'); err.hidden = true; try { await api('/auth/register', { method: 'POST', body: { displayName: form.displayName.value, email: form.email.value, password: form.password.value } }); await refreshMe(); renderHeader(); nav('/explore'); toast('Welcome to Pinora!', 'ok'); } catch (e) { err.textContent = e.message; err.hidden = false; } }

function viewLogin() {
  clear(main);
  const form = h('form', { class: 'form', onsubmit: async (e) => { e.preventDefault(); await doLogin(form); } });
  form.append(h('h1', {}, 'Log in'), h('p', { class: 'muted' }, 'Welcome back.'));
  const err = h('div', { class: 'notice notice-error', role: 'alert', hidden: true }); form.append(err);
  form.append(field('Email', h('input', { name: 'email', type: 'email', required: true, autocomplete: 'email' })));
  form.append(field('Password', h('input', { name: 'password', type: 'password', required: true, autocomplete: 'current-password' })));
  form.append(h('div', { class: 'form-actions' }, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Log in')));
  form.append(h('p', { class: 'muted' }, 'New here? ', linkEl('/register', 'Create an account')));
  main.append(form);
}
async function doLogin(form) { const err = form.querySelector('.notice-error'); err.hidden = true; try { await api('/auth/login', { method: 'POST', body: { email: form.email.value, password: form.password.value } }); await refreshMe(); renderHeader(); nav('/explore'); toast('Logged in', 'ok'); } catch (e) { err.textContent = e.message; err.hidden = false; } }

// ---------- create pin ----------
async function viewCreate() {
  clear(main); let aiState = null;
  const form = h('form', { class: 'form', id: 'create-form', style: 'max-width:640px', onsubmit: (e) => { e.preventDefault(); submitPin(form); } });
  form.append(h('h1', {}, 'Create a pin'), h('p', { class: 'muted' }, 'Upload an image. Optionally get AI suggestions — you review, edit, and approve everything before saving. Nothing is saved automatically.'));

  const fileInput = h('input', { type: 'file', name: 'image', accept: 'image/jpeg,image/png,image/webp', required: true, id: 'image-input', style: 'display:none' });
  const drop = h('label', { class: 'dropzone', for: 'image-input' }, '📷 ', h('strong', {}, 'Choose an image'), ' or drag & drop', h('div', { class: 'muted', style: 'font-size:.8rem;margin-top:.3rem' }, 'JPEG, PNG, or WebP · max 8 MB'));
  form.append(drop, fileInput, h('div', { id: 'preview-wrap', class: 'section' }));

  // AI
  form.append(h('div', { class: 'row section' },
    h('button', { type: 'button', class: 'btn btn-accent', id: 'ai-analyze', onclick: () => runAiAnalyze(form) }, '✨ Analyze with AI'),
    h('span', { class: 'muted', id: 'ai-status' }, 'AI is optional. Manual entry always works.')));
  form.append(h('div', { id: 'ai-panel' }));

  // fields
  form.append(field('Title *', h('input', { name: 'title', id: 'f-title', required: true, maxlength: '200' })));
  form.append(field('Description', h('textarea', { name: 'description', id: 'f-description', rows: '3', maxlength: '2000' })));
  const fr = h('div', { class: 'field-row' });
  fr.append(field('Category', h('input', { name: 'category', id: 'f-category', maxlength: '80' })));
  fr.append(field('Visual style', h('input', { name: 'style', id: 'f-style', maxlength: '120' })));
  form.append(fr);
  form.append(field('Tags / keywords', h('input', { name: 'tags', id: 'f-tags', placeholder: 'comma, separated, keywords' }), 'Comma separated.'));
  form.append(field('Main objects / subjects', h('input', { name: 'objects', id: 'f-objects', placeholder: 'comma, separated' })));
  form.append(field('Dominant colours', h('input', { name: 'colors', id: 'f-colors', placeholder: 'e.g. navy, cream, terracotta' })));
  form.append(field('Source link (optional)', h('input', { name: 'sourceUrl', type: 'url', placeholder: 'https://…' })));

  const fr2 = h('div', { class: 'field-row' });
  fr2.append(field('Pin visibility', h('select', { name: 'visibility', id: 'f-visibility' }, h('option', { value: 'public' }, 'Public'), h('option', { value: 'private' }, 'Private'))));
  const boardSelect = h('select', { name: 'boardId', id: 'f-board' }, h('option', { value: '' }, 'No board'));
  fr2.append(field('Add to board', boardSelect)); form.append(fr2);
  if (me) { try { const r = await api('/boards/mine'); for (const b of r.boards) boardSelect.append(h('option', { value: b.id }, b.name + (b.visibility === 'private' ? ' (private)' : ''))); } catch { /* */ } }

  form.append(h('div', { class: 'field' }, h('label', {}, h('input', { type: 'checkbox', name: 'approved', id: 'f-approved', required: true }), ' I have reviewed the details and approve saving this pin.')));
  form.append(h('div', { class: 'form-actions' }, h('button', { class: 'btn btn-primary', type: 'submit', id: 'save-pin' }, 'Approve & save pin'), h('a', { class: 'btn', href: '/explore', onclick: (e) => { e.preventDefault(); nav('/explore'); } }, 'Cancel')));

  fileInput.addEventListener('change', () => renderPreview(fileInput));
  // drag & drop
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.style.borderColor = 'var(--brand)'; });
  drop.addEventListener('dragleave', () => { drop.style.borderColor = ''; });
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.style.borderColor = ''; if (e.dataTransfer.files[0]) { fileInput.files = e.dataTransfer.files; renderPreview(fileInput); } });

  // AI status hint
  try { const st = await api('/ai/status'); const el = document.getElementById('ai-status'); if (el) el.textContent = st.ready ? 'AI ready — suggestions are editable; you approve before saving.' : (st.message || 'AI not ready; manual entry works.'); } catch { /* */ }
  main.append(form);
}
function renderPreview(fileInput) { const wrap = document.getElementById('preview-wrap'); clear(wrap); const file = fileInput.files && fileInput.files[0]; if (!file) return; wrap.append(h('img', { src: URL.createObjectURL(file), alt: 'Selected image preview', style: 'max-width:240px;border-radius:12px;border:1px solid var(--line)' })); }

async function runAiAnalyze(form) {
  const fileInput = form.querySelector('#image-input'); const panel = document.getElementById('ai-panel'); const statusEl = document.getElementById('ai-status');
  const file = fileInput.files && fileInput.files[0];
  if (!file) { toast('Choose an image first.', 'error'); return; }
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) { renderAiUnsupported(panel, 'Unsupported image type. Use JPEG, PNG, or WebP.'); return; }
  if (file.size > 8 * 1024 * 1024) { renderAiUnsupported(panel, 'Image is too large (max 8 MB).'); return; }
  clear(panel); panel.append(h('div', { class: 'notice notice-info', role: 'status' }, h('span', { class: 'spinner' }), ' Analyzing image… (nothing is saved; you can keep editing)'));
  if (statusEl) statusEl.textContent = 'Analyzing…';
  const fd = new FormData(); fd.append('image', file);
  try { const r = await api('/ai/analyze', { method: 'POST', form: fd }); renderAiSuggestions(form, panel, r.suggestions); if (statusEl) statusEl.textContent = 'Suggestions ready — review and edit.'; }
  catch (e) { clear(panel); if (e.status === 415) renderAiUnsupported(panel, e.message || 'Unsupported image.'); else renderAiFailure(panel, form, e.message || 'AI analysis failed.'); if (statusEl) statusEl.textContent = 'AI unavailable — manual entry still works.'; }
}
function renderAiUnsupported(panel, msg) { clear(panel); panel.append(h('div', { class: 'notice notice-error', role: 'alert' }, h('strong', {}, 'Unsupported image. '), msg + ' You can still enter details manually.')); }
function renderAiFailure(panel, form, msg) { clear(panel); panel.append(h('div', { class: 'notice notice-error', role: 'alert' }, h('strong', {}, 'AI analysis unavailable. '), msg + ' ', h('button', { type: 'button', class: 'btn btn-sm', onclick: () => runAiAnalyze(form) }, 'Retry'), ' — or continue manually below.')); }
function renderAiSuggestions(form, panel, s) {
  clear(panel); const box = h('div', { class: 'ai-panel' });
  box.append(h('div', { class: 'spread' }, h('h3', {}, h('span', { class: 'ai-badge' }, '✨ AI suggestions')), ''));
  box.append(h('p', { class: 'muted', text: s.note || 'Review and edit. Nothing is saved until you approve.' }));
  const title = aiInput('Suggested title', 'a-title', s.title || ''); const desc = aiTextarea('Suggested description', 'a-desc', s.description || '');
  const tags = aiInput('Tags / keywords', 'a-tags', (s.tags || []).join(', ')); const objects = aiInput('Main objects / subjects', 'a-objects', (s.objects || []).join(', '));
  const colors = aiInput('Dominant colours', 'a-colors', (s.dominantColors || []).join(', ')); const style = aiInput('Visual style', 'a-style', s.visualStyle || ''); const category = aiInput('Suggested category', 'a-category', s.suggestedCategory || '');
  box.append(title, desc, tags, objects, colors, style, category);
  if (s.suggestedBoard && s.suggestedBoard.name) box.append(h('p', { class: 'muted' }, 'Suggested board: ', h('strong', {}, s.suggestedBoard.name), ' (you choose; never auto-saved)'));
  if (s.uncertain && s.uncertain.length) box.append(h('p', { class: 'muted' }, 'Less certain about: ' + s.uncertain.join(', ')));
  box.append(h('div', { class: 'form-actions' },
    h('button', { type: 'button', class: 'btn btn-primary btn-sm', onclick: () => applySuggestions(form, box) }, 'Use these suggestions'),
    h('button', { type: 'button', class: 'btn btn-sm', onclick: () => runAiAnalyze(form) }, 'Regenerate'),
    h('button', { type: 'button', class: 'btn btn-sm', onclick: () => clear(panel) }, 'Dismiss')));
  box.append(h('p', { class: 'muted', style: 'font-size:.78rem' }, 'AI output may be incomplete or wrong. You remain responsible for what you save.'));
  panel.append(box);
}
function aiInput(label, id, value) { return h('div', { class: 'ai-field' }, h('label', { for: id }, label), h('input', { id, value })); }
function aiTextarea(label, id, value) { return h('div', { class: 'ai-field' }, h('label', { for: id }, label), h('textarea', { id, rows: '2' }, value)); }
function applySuggestions(form, box) { const g = (id) => box.querySelector('#' + id); setVal(form, '#f-title', g('a-title').value); setVal(form, '#f-description', g('a-desc').value); setVal(form, '#f-tags', g('a-tags').value); setVal(form, '#f-objects', g('a-objects').value); setVal(form, '#f-colors', g('a-colors').value); setVal(form, '#f-style', g('a-style').value); setVal(form, '#f-category', g('a-category').value); toast('Suggestions copied — review, edit, and approve.', 'ok'); }
function setVal(form, sel, v) { const el = form.querySelector(sel); if (el) el.value = v; }

async function submitPin(form) {
  const saveBtn = form.querySelector('#save-pin'); saveBtn.disabled = true;
  const fileInput = form.querySelector('#image-input');
  if (!fileInput.files || !fileInput.files[0]) { toast('Choose an image.', 'error'); saveBtn.disabled = false; return; }
  if (!form.approved.checked) { toast('Please approve before saving.', 'error'); saveBtn.disabled = false; return; }
  const fd = new FormData(); fd.append('image', fileInput.files[0]); fd.append('approved', 'true');
  const fields = { title: 'title', description: 'description', category: 'category', style: 'style', tags: 'tags', objects: 'objects', colors: 'colors', sourceUrl: 'sourceUrl', visibility: 'visibility', boardId: 'boardId' };
  for (const [key, name] of Object.entries(fields)) { const el = form.querySelector(`[name="${name}"]`); if (el && el.value != null) fd.append(key, el.value); }
  try { const r = await api('/pins', { method: 'POST', form: fd }); toast('Pin saved!', 'ok'); nav('/pin/' + r.pin.id); } catch (e) { toast(e.message || 'Could not save pin.', 'error'); saveBtn.disabled = false; }
}

// ---------- pin detail ----------
async function viewPin(id) {
  viewLoading();
  try {
    const r = await api('/pins/' + encodeURIComponent(id)); const pin = r.pin; const boards = r.boards || [];
    clear(main);
    const wrap = h('article', { class: 'pin-detail' });
    wrap.append(h('div', { class: 'image' }, h('img', { src: pin.imageUrl, alt: pin.title || 'Pin image' })));
    const info = h('div', {});
    info.append(h('div', { class: 'spread' }, h('h1', { text: pin.title || 'Untitled' }), h('span', { class: 'badge ' + (pin.visibility === 'public' ? 'badge-public' : 'badge-private'), text: pin.visibility })));
    if (pin.owner) info.append(h('a', { class: 'creator', href: '/user/' + pin.owner.id, onclick: (e) => { e.preventDefault(); nav('/user/' + pin.owner.id); } }, h('span', { class: 'avatar' }, initials(pin.owner.displayName)), h('span', {}, pin.owner.displayName)));
    if (pin.description) info.append(h('p', { class: 'prose', text: pin.description }));
    if (pin.category) info.append(h('p', {}, h('span', { class: 'chip' }, pin.category)));
    if (pin.style) info.append(h('p', { class: 'muted' }, 'Style: ' + pin.style));
    if (pin.tags && pin.tags.length) info.append(h('div', { class: 'chips' }, pin.tags.map((t) => h('span', { class: 'chip' }, t))));
    if (pin.objects && pin.objects.length) info.append(h('div', { class: 'chips' }, pin.objects.map((t) => h('span', { class: 'chip' }, t))));
    if (pin.colors && pin.colors.length) info.append(h('div', { class: 'chips' }, pin.colors.map((c) => h('span', { class: 'chip' }, h('span', { class: 'swatch', style: 'background:' + safeColor(c) }), ' ' + c))));
    if (pin.sourceUrl) info.append(h('p', {}, h('a', { href: pin.sourceUrl, target: '_blank', rel: 'noopener noreferrer nofollow' }, 'Source')));
    if (boards.length) info.append(h('p', { class: 'muted' }, 'On boards: ', boards.map((b) => linkEl('/board/' + b.id, b.name))));
    const shareUrl = location.origin + '/pin/' + pin.id;
    info.append(h('div', { class: 'row section' }, h('input', { type: 'text', readonly: true, value: shareUrl, 'aria-label': 'Shareable link', id: 'share-url', style: 'flex:1;min-width:200px;padding:.5rem;border:1px solid var(--line);border-radius:9px' }), h('button', { class: 'btn btn-sm', onclick: () => copyText(shareUrl, 'Link copied') }, 'Copy link')));
    const actions = h('div', { class: 'row section' });
    if (me) { actions.append(h('button', { class: 'btn btn-primary', onclick: () => openSaveToBoardModal(pin) }, 'Save to board')); if (pin.isOwner) { actions.append(h('a', { class: 'btn', href: '/pin/' + pin.id + '/edit', onclick: (e) => { e.preventDefault(); nav('/pin/' + pin.id + '/edit'); } }, 'Edit')); actions.append(h('button', { class: 'btn btn-danger', onclick: async () => { if (confirm('Delete this pin?')) { await api('/pins/' + pin.id, { method: 'DELETE' }); toast('Pin deleted', 'ok'); nav('/explore'); } } }, 'Delete')); } }
    else actions.append(h('a', { class: 'btn', href: '/login', onclick: (e) => { e.preventDefault(); nav('/login'); } }, 'Log in to save'));
    info.append(actions);
    wrap.append(info); main.append(wrap);
    main.append(h('p', { class: 'section' }, h('a', { href: '/explore', onclick: (e) => { e.preventDefault(); history.back(); } }, '← Back')));
    // related ideas
    const related = h('section', { class: 'section', id: 'related' }, h('h2', {}, 'Related ideas'));
    main.append(related);
    try { const rr = await api('/pins/' + encodeURIComponent(id) + '/related'); clear(related); related.append(h('h2', {}, 'Related ideas')); related.append(rr.pins.length ? masonry(rr.pins) : emptyState('No related ideas yet.')); } catch { /* */ }
  } catch (e) { viewError(e.message || 'Could not load pin.', () => viewPin(id)); }
}
function safeColor(c) { return /^#[0-9a-fA-F]{3,8}$/.test(c) || /^[a-zA-Z]+$/.test(c) ? c : 'transparent'; }
async function copyText(text, okMsg) { try { await navigator.clipboard.writeText(text); toast(okMsg, 'ok'); } catch { const ta = h('textarea', { value: text }); document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast(okMsg, 'ok'); } }

// save-to-board modal
async function openSaveToBoardModal(pin) {
  let boards = []; try { const r = await api('/boards/mine'); boards = r.boards; } catch { /* */ }
  const sel = h('select', { 'aria-label': 'Choose board' }, boards.map((b) => h('option', { value: b.id }, b.name)), h('option', { value: '__new__' }, '+ Create new board'));
  const nameInput = h('input', { placeholder: 'New board name', style: 'padding:.5rem;border:1px solid var(--line);border-radius:9px;margin-top:.4rem;width:100%' });
  const overlay = h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Save to board', style: 'position:fixed;inset:0;background:rgba(16,32,28,.45);display:grid;place-items:center;z-index:300;padding:1rem', onclick: (e) => { if (e.target === overlay) overlay.remove(); } });
  const box = h('div', { class: 'card', style: 'padding:1.2rem;max-width:380px;width:100%' },
    h('h3', {}, 'Save to board'), sel, nameInput,
    h('div', { class: 'form-actions' }, h('button', { class: 'btn btn-primary btn-sm', onclick: async () => { try { let boardId = sel.value; if (boardId === '__new__') { const r = await api('/boards', { method: 'POST', body: { name: nameInput.value.trim() || 'Untitled board' } }); boardId = r.board.id; } await api('/boards/' + boardId + '/pins', { method: 'POST', body: { pinId: pin.id } }); toast('Saved to board', 'ok'); overlay.remove(); } catch (e) { toast(e.message || 'Could not save.', 'error'); } } }, 'Save'), h('button', { class: 'btn btn-sm', onclick: () => overlay.remove() }, 'Cancel')));
  overlay.append(box); document.body.append(overlay);
}

// ---------- edit pin ----------
async function viewPinEdit(id) {
  viewLoading();
  try {
    const pin = (await api('/pins/' + encodeURIComponent(id))).pin; clear(main);
    const form = h('form', { class: 'form', onsubmit: async (e) => { e.preventDefault(); await submitPinEdit(form, id); } });
    form.append(h('h1', {}, 'Edit pin'));
    form.append(field('Title *', h('input', { name: 'title', required: true, maxlength: '200', value: pin.title })));
    form.append(field('Description', h('textarea', { name: 'description', rows: '3', maxlength: '2000' }, pin.description || '')));
    const fr = h('div', { class: 'field-row' }); fr.append(field('Category', h('input', { name: 'category', maxlength: '80', value: pin.category || '' }))); fr.append(field('Visual style', h('input', { name: 'style', maxlength: '120', value: pin.style || '' }))); form.append(fr);
    form.append(field('Tags / keywords', h('input', { name: 'tags', value: (pin.tags || []).join(', ') })));
    form.append(field('Main objects / subjects', h('input', { name: 'objects', value: (pin.objects || []).join(', ') })));
    form.append(field('Dominant colours', h('input', { name: 'colors', value: (pin.colors || []).join(', ') })));
    form.append(field('Source link', h('input', { name: 'sourceUrl', type: 'url', value: pin.sourceUrl || '' })));
    form.append(field('Pin visibility', h('select', { name: 'visibility' }, h('option', { value: 'public', selected: pin.visibility === 'public' }, 'Public'), h('option', { value: 'private', selected: pin.visibility === 'private' }, 'Private'))));
    form.append(h('div', { class: 'form-actions' }, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Save changes'), h('a', { class: 'btn', href: '/pin/' + id, onclick: (e) => { e.preventDefault(); nav('/pin/' + id); } }, 'Cancel')));
    main.append(form);
  } catch (e) { viewError(e.message, () => viewPinEdit(id)); }
}
async function submitPinEdit(form, id) { const body = {}; for (const name of ['title', 'description', 'category', 'style', 'tags', 'objects', 'colors', 'sourceUrl', 'visibility']) { const el = form.querySelector(`[name="${name}"]`); if (el) body[name] = el.value; } try { await api('/pins/' + id, { method: 'PATCH', body }); toast('Saved', 'ok'); nav('/pin/' + id); } catch (e) { toast(e.message, 'error'); } }

// ---------- boards ----------
async function viewBoards() {
  viewLoading();
  try {
    const r = await api('/boards/mine'); clear(main);
    main.append(h('div', { class: 'spread section' }, h('h1', {}, 'My boards'), h('button', { class: 'btn btn-primary', onclick: () => createBoardPrompt() }, 'New board')));
    const list = h('div', { class: 'board-grid' });
    if (!r.boards.length) main.append(emptyState('No boards yet.', 'Create a board', '/boards'));
    for (const b of r.boards) list.append(boardCard(b));
    main.append(list, h('div', { id: 'board-create' }));
  } catch (e) { viewError(e.message, viewBoards); }
}
function boardCard(b) { return h('article', { class: 'card' }, h('a', { href: '/board/' + b.id, onclick: (e) => { e.preventDefault(); nav('/board/' + b.id); }, style: 'color:inherit' }, h('div', { class: 'body' }, h('p', { class: 'title', text: b.name }), h('p', { class: 'meta' }, h('span', { class: 'badge ' + (b.visibility === 'public' ? 'badge-public' : 'badge-private') }, b.visibility), ' · ' + b.pinCount + ' pins')))); }
async function createBoardPrompt() {
  const area = document.getElementById('board-create'); clear(area);
  const name = h('input', { placeholder: 'Board name', required: true, maxlength: '100', style: 'padding:.5rem;border:1px solid var(--line);border-radius:9px;width:100%' });
  const vis = h('select', { style: 'padding:.5rem;border:1px solid var(--line);border-radius:9px;margin-top:.4rem;width:100%' }, h('option', { value: 'private' }, 'Private (default)'), h('option', { value: 'public' }, 'Public'));
  area.append(h('div', { class: 'card', style: 'padding:1rem;margin-top:1rem' }, h('h3', {}, 'New board'), name, vis, h('div', { class: 'form-actions' }, h('button', { class: 'btn btn-primary btn-sm', onclick: async () => { try { await api('/boards', { method: 'POST', body: { name: name.value, visibility: vis.value } }); viewBoards(); } catch (e) { toast(e.message, 'error'); } } }, 'Create'))));
}

async function viewBoard(id) {
  viewLoading();
  try {
    const r = await api('/boards/' + encodeURIComponent(id)); const b = r.board; const pins = r.pins || []; clear(main);
    const header = h('div', { class: 'spread section' }, h('div', {}, h('h1', { text: b.name }), h('p', { class: 'muted' }, h('span', { class: 'badge ' + (b.visibility === 'public' ? 'badge-public' : 'badge-private') }, b.visibility), ' · ' + pins.length + ' pins' + (b.description ? ' · ' + b.description : ''))));
    if (b.isOwner) { const controls = h('div', { class: 'row' }, h('button', { class: 'btn btn-sm', onclick: () => renameBoard(b) }, 'Rename'), h('button', { class: 'btn btn-sm', onclick: () => togglePrivacy(b) }, b.visibility === 'public' ? 'Make private' : 'Make public'), h('button', { class: 'btn btn-sm btn-danger', onclick: async () => { if (confirm('Delete this board? Pins are kept.')) { await api('/boards/' + b.id, { method: 'DELETE' }); toast('Board deleted', 'ok'); nav('/boards'); } } }, 'Delete')); header.append(controls); }
    main.append(header);
    if (b.visibility === 'public') { const shareUrl = location.origin + '/board/' + b.id; main.append(h('div', { class: 'row section' }, h('input', { type: 'text', readonly: true, value: shareUrl, style: 'flex:1;min-width:200px;padding:.5rem;border:1px solid var(--line);border-radius:9px' }), h('button', { class: 'btn btn-sm', onclick: () => copyText(shareUrl, 'Link copied') }, 'Copy link'))); }
    if (!pins.length) main.append(emptyState('No pins on this board yet.')); else {
      const m = masonry(pins);
      // add remove controls
      if (b.isOwner) { for (const card of m.children) { const pid = card.querySelector('.pin-link')?.getAttribute('href')?.split('/').pop(); card.append(h('div', { class: 'actions' }, h('button', { class: 'save-btn', style: 'background:var(--danger);color:#fff', onclick: async (e) => { e.preventDefault(); await api('/boards/' + b.id + '/pins/' + pid, { method: 'DELETE' }); viewBoard(id); } }, 'Remove'))); } }
      main.append(m);
    }
  } catch (e) { viewError(e.message, () => viewBoard(id)); }
}
async function renameBoard(b) { const name = prompt('Rename board', b.name); if (name == null) return; try { await api('/boards/' + b.id, { method: 'PATCH', body: { name: name.trim() || b.name } }); viewBoard(b.id); } catch (e) { toast(e.message, 'error'); } }
async function togglePrivacy(b) { try { await api('/boards/' + b.id, { method: 'PATCH', body: { visibility: b.visibility === 'public' ? 'private' : 'public' } }); viewBoard(b.id); } catch (e) { toast(e.message, 'error'); } }

// ---------- profile ----------
async function viewUser(id) {
  viewLoading();
  try {
    const r = await api('/users/' + encodeURIComponent(id)); clear(main);
    main.append(h('section', { class: 'section' }, h('h1', { text: r.user.displayName }), r.user.bio ? h('p', { class: 'muted prose', text: r.user.bio }) : null, h('p', { class: 'muted' }, 'Joined ' + new Date(r.user.createdAt).toLocaleDateString()), r.isSelf ? h('a', { class: 'btn btn-sm', href: '/settings', onclick: (e) => { e.preventDefault(); nav('/settings'); } }, 'Edit profile') : null));
    main.append(h('section', { class: 'section' }, h('h2', {}, 'Boards'), r.boards.length ? (() => { const g = h('div', { class: 'board-grid' }); for (const b of r.boards) g.append(boardCard(b)); return g; })() : emptyState('No public boards.')));
    main.append(h('section', { class: 'section' }, h('h2', {}, 'Pins'), r.pins.length ? masonry(r.pins) : emptyState('No public pins.')));
  } catch (e) { viewError(e.message, () => viewUser(id)); }
}

// ---------- search ----------
async function viewSearch() {
  viewLoading();
  const q = new URLSearchParams(location.search).get('q') || '';
  clear(main);
  main.append(h('section', { class: 'section' }, h('h1', {}, 'Search'), h('p', { class: 'muted' }, q ? `Results for “${q}”` : 'Enter a keyword to search pins, boards, and people.')));
  if (!q) { main.append(emptyState('No query.')); return; }
  const status = h('div', { class: 'section', role: 'status' }, h('span', { class: 'spinner' }), ' Searching…'); main.append(status);
  try {
    const r = await api('/search?q=' + encodeURIComponent(q)); status.remove();
    if (!r.total) { main.append(emptyState('No results for “' + q + '”.')); return; }
    if (r.pins.length) main.append(h('section', { class: 'section' }, h('h2', {}, 'Pins'), masonry(r.pins)));
    if (r.boards.length) { const s = h('section', { class: 'section' }, h('h2', {}, 'Boards')); const g = h('div', { class: 'board-grid' }); for (const b of r.boards) g.append(boardCard(b)); s.append(g); main.append(s); }
    if (r.users.length) { const s = h('section', { class: 'section' }, h('h2', {}, 'People')); const ul = h('ul'); for (const u of r.users) ul.append(h('li', {}, linkEl('/user/' + u.id, u.displayName))); s.append(ul); main.append(s); }
  } catch (e) { status.textContent = 'Search failed: ' + e.message; }
}

// ---------- settings ----------
async function viewSettings() {
  if (!me) { nav('/login'); return; }
  clear(main);
  const form = h('form', { class: 'form', onsubmit: async (e) => { e.preventDefault(); await saveProfile(form); } });
  form.append(h('h1', {}, 'Profile settings'), field('Display name', h('input', { name: 'displayName', required: true, maxlength: '80', value: me.displayName })), field('Bio', h('textarea', { name: 'bio', rows: '3', maxlength: '500' }, '')), h('div', { class: 'form-actions' }, h('button', { class: 'btn btn-primary', type: 'submit' }, 'Save profile')));
  try { const r = await api('/users/' + me.id); form.querySelector('[name="bio"]').value = r.user.bio || ''; } catch { /* */ }
  main.append(form, h('section', { class: 'form section' }, h('h2', {}, 'Delete account'), h('p', { class: 'muted' }, 'Permanently delete your account and your owned pins and boards.'), h('button', { class: 'btn btn-danger', onclick: deleteAccount }, 'Delete my account')));
}
async function saveProfile(form) { try { const r = await api('/users/me', { method: 'PATCH', body: { displayName: form.displayName.value, bio: form.bio.value } }); me = r.user; renderHeader(); toast('Profile saved', 'ok'); } catch (e) { toast(e.message, 'error'); } }
async function deleteAccount() { if (!confirm('Delete your account permanently? This cannot be undone.')) return; try { await api('/users/me', { method: 'DELETE', body: { confirm: 'true' } }); me = null; renderHeader(); nav('/'); toast('Account deleted', 'ok'); } catch (e) { toast(e.message, 'error'); } }

function viewNotFound() { clear(main); main.append(h('div', { class: 'empty' }, h('h1', {}, 'Page not found'), linkEl('/explore', 'Go to Explore'))); }

// ---------- router ----------
async function refreshMe() { try { me = (await api('/auth/me')).user; } catch { me = null; } }
async function router() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  renderHeader();
  try {
    if (path === '/') await viewLanding();
    else if (path === '/explore') await viewExplore();
    else if (path === '/create') { if (!me) { nav('/login'); return; } await viewCreate(); }
    else if (path === '/login') viewLogin();
    else if (path === '/register') viewRegister();
    else if (path === '/search') await viewSearch();
    else if (path === '/boards') { if (!me) { nav('/login'); return; } await viewBoards(); }
    else if (path === '/settings') { if (!me) { nav('/login'); return; } await viewSettings(); }
    else if (/^\/pin\/[^/]+$/.test(path)) await viewPin(decodeURIComponent(path.split('/')[2]));
    else if (/^\/pin\/[^/]+\/edit$/.test(path)) { if (!me) { nav('/login'); return; } await viewPinEdit(decodeURIComponent(path.split('/')[2])); }
    else if (/^\/board\/[^/]+$/.test(path)) await viewBoard(decodeURIComponent(path.split('/')[2]));
    else if (/^\/user\/[^/]+$/.test(path)) await viewUser(decodeURIComponent(path.split('/')[2]));
    else if (/^\/share\/[^/]+$/.test(path)) await viewPin(decodeURIComponent(path.split('/')[2]));
    else viewNotFound();
  } catch (e) { viewError(e.message || 'Something went wrong.', router); }
}

window.addEventListener('popstate', router);
document.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; const href = a.getAttribute('href'); if (!href) return; if (a.target === '_blank' || a.hasAttribute('download')) return; if (href.startsWith('http') || href.startsWith('//') || href.startsWith('#') || href.startsWith('mailto:')) return; if (a.origin && a.origin !== location.origin) return; e.preventDefault(); nav(href); });

await refreshMe();
renderHeader();
await router();
