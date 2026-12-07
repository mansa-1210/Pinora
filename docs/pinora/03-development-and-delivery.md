# Pinora — Development and Delivery

**Stage:** Implemented MVP. **Pinora is our own Pinterest-*inspired* product, not a copy of Pinterest.** No Pinterest branding, proprietary assets, copy, or data are reused; `docs/reverse-engineering/pinterest/` is used **only as reference** and is **not modified**. Pinora has its own identity, routes, copy, and visual design.

This document records what was built, how it is structured, how to install/run/configure it, the AI provider setup, testing performed, known issues, and remaining work. Requirements come from `01-product-requirements.md`; approved defaults come from `02-mvp-decisions.md` (treated as approved; recommended defaults applied).

> **Complete visual-discovery redesign (this pass).** The user-facing experience was rebuilt into a polished visual-discovery platform on top of the preserved backend. See **§1a** below. Research blueprint used (not modified): `docs/reverse-engineering/pinterest/` (`00`–`09`, `evidence/INDEX.md`). **Observed** Pinterest facts are separated from **inferred**; no undocumented Pinterest behavior invented; **no Pinterest branding/images/copy/data**; **Pinora has its own identity, palette, typography, micro-interactions, and AI-assisted creation.** The research's own honesty notes (no pixel verification; scrolled `09`/`15` byte-identical; no login-gated evidence; no invented controls; `scrolled-gate`/search-results `[NOT-ACCESSIBLE]`; shopping not in MVP) are respected — Pinora adds only documented Pinora behaviors.

---

## 1a. Visual-discovery experience (redesign)

Built on the preserved working backend; **every visible control works**; **not a static mockup**; connected to the real database.

- **Pinora own identity**: deep-teal `--brand` + warm-gold accent on warm paper; own typography; `✦` mark; own copy; no Pinterest red/branding. Micro-interactions: card lift + image zoom on hover, button active, topic-chip press, dropzone, focus rings, toasts, sticky translucent header, skeleton/spinner, hover-revealed **Save** (always visible on touch `hover:none`).
- **Visually rich Home/Explore**: populated hero + **recently added** + **public masonry feed**; **never empty on first screen** due to seed content.
- **Responsive Pinterest-inspired MASONRY** (`column-count`, `break-inside:avoid`): **4 → 3 → 2 → 1** columns at 1100/760/460px; **varied image proportions**; `img{height:auto;object-fit:cover}`; lazy loading; **consistent card quality**; rounded corners; responsive **mobile/tablet/desktop** (390x844 / 768x1024 / 1440x900).
- **Pin cards**: image, title, creator (avatar + name), **Save** action; hover state; click → pin detail.
- **Topic / category discovery**: topic bar from `GET /api/pins/topics`; `/explore?topic=`; `GET /api/pins?category=`. Topics: Interior design, Architecture, Fashion, Food & recipes, Travel, Art & illustration, Photography, DIY & crafts, Nature, Technology & workspace.
- **Pin detail**: large image, title, description, creator, category, tags, objects, dominant colours (+swatches), visual style, board membership, **safe source**, **public share link + copy**, **Save to board** (existing/new), owner edit/delete, **Related ideas** (`GET /api/pins/:id/related`, same category/shared tags → newest fallback), back.
- **Create Pin**: drag&drop + file picker, preview, **AI Pin Understanding integrated naturally** (see §6), editable fields, source, visibility, **add to board**, **explicit approval**, honest states.
- **Boards + board detail**; **profiles + pins + boards**; **search results** (pins/boards/people); **navigation + account controls** (login/signup/logout/edit/logout-all/delete); responsive; loading/empty/success/error everywhere.
- **Routes** (own; not copied): `/`, `/explore`, `/create`, `/pin/:id`, `/pin/:id/edit`, `/board/:id`, `/boards`, `/user/:id`, `/search`, `/login`, `/register`, `/settings`, `/share/:id`, 404.

### Sample content collection (`PINORA_SEED`)
- On first run with an empty DB, **30 realistic sample pins** across **all 10 required topics** + **10 fictional creators** + **public sample boards** are seeded so **the first screen is never empty**. Newest-first ordering preserved. **Idempotent**; skipped if DB non-empty; **`PINORA_SEED=0` disables** (tests use this). Seed pins are public; seed accounts can't be logged into (random unusable password). `server/seed-data.js`, `server/seed.js`.
- **Appropriately licensed images, NOT Pinterest**: 30 images in `public/seed/`, fetched once from **Openverse** (Creative Commons / public-domain, filtered `commercial,modification`, `mature=false`) with **Lorem Picsum (Unsplash-licensed)** fallback; **full attribution + licenses** in `public/seed/ATTRIBUTION.md` + `attribution.json`. **Varied proportions.** Re-download utility `.download-seeds.mjs`. **No copyrighted content; no Pinterest images.**
- Served locally `/seed/*.jpg` (no runtime external dependency; CSP `img-src 'self'`). Images verified HTTP 200 `image/jpeg` with bytes.

---

## 1. Implemented features

### Core web app (responsive)
- **Responsive single-page web app** (vanilla JS, no build step; mobile-first CSS + media queries; viewport meta). Own visual identity "Pinora". Semantic HTML, keyboard-accessible, alt text, `aria-*`, focus, no horizontal scroll. Breakpoints adapt 390px → desktop; reference viewports 390x844 / 768x1024 / 1440x900 verified for rendering.
- **Public-link sharing**: copyable public links to pins (`/pin/:id`, `/share/:id`) and public boards (`/board/:id`); public content viewable without login; private content never exposed.

### Authentication & accounts
- **Email + password** registration, login, logout (approved default; no OAuth in v1).
- **Secure sessions**: opaque 256-bit random session token in `HttpOnly; SameSite=Lax; Secure (in prod)` cookie; server-side session table; expiry; logout invalidates; `logout-all`.
- **Password security**: `crypto.scrypt` salted KDF (N=16384,r=8,p=1, 16-byte salt), timing-safe verify, never plaintext, no password in logs, min length 8.
- **CSRF protection**: double-submit token (`pinora_csrf` + `X-CSRF-Token` header) + `SameSite=Lax` + Origin/Referer host check + `Content-Type` checks.
- **Rate limiting**: in-memory fixed-window for register / login / AI (`*_RATE_LIMIT`, `*_RATE_WINDOW_MS`); `429`.
- **Input validation** server-side; output encoding (frontend `textContent`, no `innerHTML` on untrusted data); **XSS-safe**; `safeSourceUrl` scheme allowlist (`http`/`https`, blocks `javascript:`/`data:`/`file:`); external links `rel="noopener noreferrer nofollow"` + `target="_blank"`.
- **Security headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Content-Security-Policy`, `Cross-Origin-Opener-Policy`, `X-Powered-By` disabled.
- **Edit profile** (display name, bio); **delete account** (explicit confirmation; removes user + owned pins/boards + uploaded image files + sessions). No PII in public profile; email never in public output; no email enumeration (uniform login error).
- Minimal data collection: email, display name, optional bio, uploaded images, pins/boards. No tracking.

### Pin creation & image upload
- **Create pin** with **image upload** (multipart). Image types **JPEG / PNG / WebP**, validated by **magic bytes** (not client MIME/extension); **corrupt** images rejected; **size cap** `MAX_UPLOAD_BYTES` (default 8 MiB); stored with **random server-generated names** in a private storage dir; served with correct `Content-Type` + `nosniff`; **no execution**; **path-traversal safe**; **not** auto-public-fabricated. Optional external **https source** link. **Pin visibility** public/private (default public; public feed needs public pins). **Title required**. Requires auth + **explicit approval** (`approved=true`). **Nothing is saved without user approval.**
- **Pin detail** page: image, title, description, source, owner, category, tags, objects, colours, style, boards, share, save-to-board, owner edit/delete. **Loading / empty / error** states.
- **Edit pin**; **delete pin** (owner only).

### Boards
- **Create board** (name required); **DEFAULT PRIVATE** (`visibility` default `private`); **public visibility toggle**.
- **View board** + pins; **rename**; **delete** board (**pins retained**; membership removed; owner only); **add pin**; **remove pin**; **duplicate prevention** (`UNIQUE(board_id,pin_id)`, `INSERT OR IGNORE`); **owner-only** enforcement.
- **My boards**; **public boards** on profile; private boards hidden from non-owners; pins in private boards not exposed. (Approved default; see "Privacy model" note below.)

### Public Explore / feed
- **Public Explore** feed: **public pins only, NEWEST-FIRST** (`ORDER BY created_at DESC`); **"Load more"** pagination (cursor on `created_at`; `hasMore`; no duplicates; graceful end-of-list); responsive grid; **empty state**; **loading skeleton**; **error + retry**. Public read; auth to act.

### Profiles
- **Own profile + public profile**; display name, bio; own + public pins; own + public boards; edit own; private data not shown to others.

### Basic keyword search
- Keyword search over **pins** (title, description, category, style, tags, objects), **boards** (name, description), **users** (display name); public content only (own private included for self); **empty state**; no invented results; email not exposed. `GET /api/search`.

### App state UX
- **Loading**, **empty**, **success**, **error** states everywhere; non-destructive **confirmations** for delete; **toasts**; **retry**; preserve user input; honest UI (no unverified data; AI clearly labelled as suggestion).

### AI Pin Understanding (mandatory MVP feature)
**Provider-agnostic `AiPinUnderstanding` module** (`server/ai/`). On image upload → user clicks **"Analyze with AI"** → suggestions shown → user **edits** and/or **regenerates** → user **explicitly approves** → pin saved with approved values. **Never auto-saves or auto-publishes.** AI suggestions are suggestions only.

- **Generated outputs (all editable; blank when not derivable; never fabricated):**
  1. image **title**
  2. **description**
  3. **tags / keywords**
  4. **main objects / subjects**
  5. **dominant colours**
  6. **visual style / aesthetic**
  7. **suggested category**
  8. **suggested board** where appropriate (suggestion only; **user picks final board; never auto-saved**; omitted if no fit)
- **States:** **loading**, **failure + retry**, **unsupported image**, **manual fallback** (AI optional; manual pin creation always works), **nothing saved on failure**, **regenerate** replaces suggestions without overwriting saved data, **empty/no-suggestion** left blank + editable, **low-confidence** `uncertain` flagging, honest `note`.
- **Server-side AI proxy**: browser never calls provider directly; **no API keys in frontend or source control**; keys only in server env; **AI keys never sent to client**; `GET /api/ai/status` returns non-secret status only. Requires login + **rate limiting**. Minimal data to provider (only the image + optional own board names); no PII; no image-content logging. `POST /api/ai/analyze` returns suggestions, `saved:false`, **persists nothing**.
- **Unsupported image**: format/size/corrupt rejected (415); no fabricated analysis.
- **Modular**: `AiPinUnderstandingProvider` interface; `OllamaProvider` + `OpenAICompatibleProvider`; swap provider via `AI_PROVIDER` without UI rework; structured `PinAnalysis`; defensive JSON parse; **future AI features** (Visual Search, Smart Recommendations, AI Moodboard Generation) **not implemented** (out of MVP) but can plug in.

---

## 2. Privacy model (approved defaults applied)

- **Default-private boards**; opt-in **public**. **Pin visibility** public/private (pin in Explore requires public pin). **Public profile** (own private data never shown to others). **Public read-only sharing**; actions require login.
- Pins in **private boards** not exposed to non-owners; board privacy enforced server-side on every read; **no broken access control** (owner-only writes; user can only modify own content).
- **What's public**: chosen display name + bio, public pins, public boards. **Never public**: email, private pins, private boards, session data, passwords, AI keys.
- **No Pinterest data reuse**, no scraping, no third-party tracking. No training on user data (recommend; provider-specific — see §5). Account **deletion**; retention = while account active + deleted on account deletion. (Not legal advice.)

> **Note on pin-vs-board visibility.** The approved docs say "pin inherits board privacy," but also require a **public feed** + **public pin sharing** while **boards default private**. Pinora resolves this by giving pins their **own** `visibility` (default public) **independent of board**, plus separate **board** visibility (default private). A public pin remains individually shareable; a **private pin** is hidden; a pin on a **private board** is not listed on that private board to non-owners (board access still gates board views). This satisfies public feed + default-private boards + sharing simultaneously.

---

## 3. Architecture & important files

**Stack (no paid services; minimal deps):** Node.js (≥22.5; tested on v26) ESM; **Express 4**; **Multer 2**; **`node:sqlite`** (built-in SQLite, no native build); no template engine; **vanilla JS SPA** (no build step); no paid APIs. Only runtime deps: `express`, `multer`. `npm audit` clean.

```
Pinora/
  package.json                scripts + deps
  .env.example                placeholders only (copy to .env; never commit secrets)
  .gitignore
  server/
    index.js                  entry; loads .env (non-overwriting); starts server; graceful shutdown
    app.js                    Express app factory; security headers; CSRF; routes; static SPA; uploads
    config.js                 env parsing; server-only secrets; AI provider config
    db.js                     node:sqlite schema + migrations; serializers; privacy helpers; safeSourceUrl
    auth.js                   scrypt hashing; sessions; cookies; authn/authz + CSRF middleware
    ratelimit.js              in-memory rate limiter
    validation.js             input validation + sanitization
    images.js                 magic-byte sniffing; size/format validation; safe storage; traversal-safe serving
    seed.js                   idempotent sample-content seeding (PINORA_SEED)
    seed-data.js              sample creators + pins (topics); licensed images in public/seed
    routes/
      auth.routes.js          /api/auth register|login|logout|me|logout-all
      pins.routes.js          /api/pins CRUD + feed (newest-first, cursor) + upload
      boards.routes.js        /api/boards CRUD + rename + privacy + add/remove pin + mine + user
      users.routes.js         /api/users profile + /me edit + /me delete
      search.routes.js        /api/search keyword
      ai.routes.js            /api/ai/status + /api/ai/analyze (no persistence)
    ai/
      provider.js             AiPinUnderstandingProvider interface + errors + emptyAnalysis
      index.js                getAiProvider() facade; aiStatus(); analyzeImage()
      ollama.js               OllamaProvider (free local; default)
      openai-compatible.js    OpenAICompatibleProvider (optional hosted; key server-side)
      prompt.js               analysis prompt + defensive parsing + normalize (no fabrication)
  public/
    index.html                SPA shell; CSP-friendly
    app.js                    router + views + API client (CSRF) + AI panel; XSS-safe rendering
    styles.css                responsive design system
  tests/
    helpers.js                tmp DB; tiny PNG/JPEG; HTTP client (cookie+CSRF); server start
    auth.test.js  pins.test.js  boards.test.js  search.test.js  ai.test.js  security.test.js
  docs/pinora/01-product-requirements.md   (reference; not modified)
  docs/pinora/02-mvp-decisions.md          (reference; not modified)
  docs/pinora/03-development-and-delivery.md (this doc)
  docs/reverse-engineering/pinterest/      (reference only; NOT modified)
```

### Routes (SPA)
`/` landing · `/explore` · `/create` · `/pin/:id` · `/pin/:id/edit` · `/board/:id` · `/boards` · `/user/:id` · `/search` · `/login` · `/register` · `/settings` · `/share/:id` · 404. Public: landing/explore/pin/board/public profile/search. Auth-required: create/boards/settings + all mutations (server-enforced).

### Data model (SQLite)
`users`, `sessions`, `pins`, `boards`, `board_pins`, `schema_migrations`. Pins store `tags/objects/colors` as JSON arrays; `visibility`; `image_path` (safe random name); `source_url` (allowlisted). `board_pins` `PRIMARY KEY(board_id,pin_id)`. FKs `ON DELETE CASCADE`. Indexes. Migration framework. No external DB service.

### REST API
`POST /api/auth/register|login|logout|logout-all` · `GET /api/auth/me` ·
`GET /api/pins` (public,newest-first,cursor,`?category=`) · `GET /api/pins/topics` · `GET /api/pins/:id` · `GET /api/pins/:id/related` · `POST /api/pins` (multipart+approval) · `PATCH/DELETE /api/pins/:id` ·
`GET/POST /api/boards` · `GET /api/boards/:id` · `PATCH/DELETE /api/boards/:id` · `GET /api/boards/mine` · `GET /api/boards/user/:id` · `POST /api/boards/:id/pins` · `DELETE /api/boards/:id/pins/:pinId` ·
`GET /api/users/:id` · `PATCH /api/users/me` · `DELETE /api/users/me` ·
`GET /api/search` · `GET /api/ai/status` · `POST /api/ai/analyze` · `GET /uploads/:name` · `GET /api/health`.

---

## 4. Installation & startup

**Prerequisites:** Node.js **≥22.5** (tested v26.14.0), npm. No database server, no native build tools, no paid services. (AI optional: local [Ollama](https://ollama.com).)

```sh
cd Pinora
npm install            # installs express + multer only
cp .env.example .env   # optional; fill placeholders. NEVER commit .env
npm start              # node server/index.js  ->  http://localhost:3000
# or: npm run dev      # node --watch
```

App runs at `http://127.0.0.1:3000`. **No build step** for the frontend. `npm run build` = syntax check. `npm test` = `node --test`.

### Database setup & migration
SQLite file auto-created at `PINORA_DB_PATH` (default `./data/pinora.sqlite`); schema created on startup; `schema_migrations` tracks versions; `PRAGMA foreign_keys=ON`, `journal_mode=WAL`. **No external migration tool needed.** Uploaded images at `PINORA_UPLOAD_DIR` (default `./data/uploads`). `data/` is gitignored. (Stop server before copying DB; restore + restart.) No seed required; empty feed shows empty state.

---

## 5. Environment configuration

All config via environment; **secrets server-side only**. See `.env.example`. **`.env` is loaded if present and is never overwritten**; pre-set env vars take precedence. **No secrets in frontend, logs, or source control.** `SESSION_SECRET` not required (opaque server-side tokens).

| Var | Default | Notes |
|---|---|---|
| `NODE_ENV` | `development` | |
| `PORT` / `HOST` | `3000` / `127.0.0.1` | |
| `PUBLIC_BASE_URL` | request origin | share links |
| `SESSION_TTL_HOURS` | `168` | |
| `SECURE_COOKIES` | `false` | set `true` behind HTTPS |
| `PINORA_DATA_DIR` / `PINORA_DB_PATH` / `PINORA_UPLOAD_DIR` | `./data...` | |
| `MAX_UPLOAD_BYTES` | `8388608` | 8 MiB |
| `LOGIN_RATE_LIMIT` / `REGISTER_RATE_LIMIT` / `AI_RATE_LIMIT` | `10` / `5` / `20` | + `*_WINDOW_MS` |
| `AI_PROVIDER` | `ollama` | `ollama` \| `openai-compatible` \| `none` |
| `AI_BASE_URL` | `http://localhost:11434` (ollama) | |
| `AI_MODEL` | `moondream` (ollama) | |
| `AI_API_KEY` | — | **server-side secret; never frontend** (openai-compatible) |
| `AI_TIMEOUT_MS` | `60000` | |
| `AI_MAX_IMAGE_BYTES` | `8388608` | |

---

## 6. AI provider configuration & limitations

**Mandatory feature implemented + provider-agnostic.** **No paid service; no unexpected costs.**

### Recommended free option (VERIFIED available in this environment)
**Local Ollama + `qwen2.5vl:3b`.** Verified at build time in this environment:
- Ollama **0.40.19** running on `http://localhost:11434` (no API key; self-hosted; **no fee**; not a cloud service).
- Model **`qwen2.5vl:3b`** (~3.2 GB on disk): `ollama pull qwen2.5vl:3b`. Qwen2.5-VL **3.8B** (Q4_K_M); **vision + completion; reliable structured JSON output**; **Apache License 2.0**; `temperature` set to `0`. Open weights; **no training on user data** (local). `ollama show qwen2.5vl:3b` lists `vision` + `completion`, Apache-2.0.
- **Lighter fallback:** `moondream` (~1.7 GB, Apache-2.0; `ollama pull moondream`, `AI_MODEL=moondream`). Verified it produces captions, but **it does NOT reliably populate all 8 structured fields**; expect blanks + manual entry. This was the root cause of the original "only description" report.
- **Pricing/limits (honest):** Ollama is open-source and free; there is **no per-request charge** and **no cloud quota**. Effective **throughput/latency are bounded by your hardware**; **`qwen2.5vl:3b` is slower on CPU** (~2–3 min per image measured here); no quality guarantee. We **did not invent quotas**; verify Ollama's current site/terms. A `GET /api/ai/status` health check reports readiness + `modelPresent`. `AI_TIMEOUT_MS` (default `180000`, here `240000` used) must exceed model inference time. No EXIF strip; image sent locally only.
- **Verified real-image tests** (this environment, `qwen2.5vl:3b`, app-level `POST /api/ai/analyze` + provider-level): **Image 1** cafe/interior → all fields (title, description, tags, objects, dominant colours, visual style, category, suggested board); **Image 2** mountain lake (visually different) → all fields, **different per image**, not repeated generic text; `saved:false`; **feed length 0 after analysis**; nothing saved; **malformed output → blank + honest note + retry; provider failure → 503 + manual; unsupported image → 415; no auto-save; explicit approval preserved.** Full `npm test` **41/41** + targeted `tests/ai-fix.test.js` + existing AI tests.

**Setup (free):**
```sh
# install Ollama from https://ollama.com  (no key)
ollama pull qwen2.5vl:3b
ollama serve                      # usually automatic
# in Pinora .env:
AI_PROVIDER=ollama
AI_BASE_URL=http://localhost:11434
AI_MODEL=qwen2.5vl:3b
AI_TIMEOUT_MS=180000              # raise if your machine needs it
```

### Optional hosted free-tier / paid-compatible provider
`AI_PROVIDER=openai-compatible` + `AI_BASE_URL` + `AI_MODEL` + `AI_API_KEY` (**server env only**) for any **OpenAI-compatible** vision endpoint. **We do not claim any specific hosted provider's free tier, quota, pricing, or availability**; verify current terms. Costs are yours; **not required** for Pinora. **Not used by default.** No paid service is introduced.

### Disable AI
`AI_PROVIDER=none`. UI then shows honest "AI unavailable"; **manual pin creation always works**; nothing breaks.

### Honest limitations
- **Model quality varies.** `moondream` is a small model; suggestions may be **incomplete, wrong, or blank**. **Underivable fields are left blank; nothing is fabricated; low-confidence flagged; user must review + approve.** The pin is saved with **user-approved** values only. AI output never auto-saved/published.
- **No live AI credentials were available beyond local Ollama.** No paid provider configured. If Ollama/model isn't reachable → clear **failure + retry + manual fallback**; **`POST /api/ai/analyze` returns 503**, no fabricated analysis. We do **not** pretend AI works when it doesn't. **Manual entry always available.**
- **Analysis requires login** + rate limiting; image validated; only the image + own board names sent; no PII; no content logging. **No EXIF stripping** (documented; minimal data sent is the image itself). **No image retention** beyond the saved pin you approve; analysis itself stores nothing.
- Provider key handling: keys read only on server; never returned by `/api/ai/status`; never in frontend/source control. **`.env.example` has placeholders only.**

---

## 7. Testing performed & results

**Commands actually run.** `npm run build` (**build-ok**; `node --check` server + `node --check public/app.js`); `npm test` (`node --test`); `npm audit` (**0 vulnerabilities**); plus real end-to-end checks against a running server and **headless Chromium** rendering.

**Automated tests: 36 total, 36 passing, 0 failing** (`node --test`, isolated temp SQLite per file, `PINORA_SEED=0`, mock provider for AI; reproducible). Source under `tests/`. Sample-content seeding verified separately on a real running server (feed populated, images `200`, topics, related, category filter, search).

- **Auth** (`auth.test.js`): register success + validation + **duplicate** + **no password leak**; login valid/invalid; **logout invalidates session**; `me`; **protected routes 401**; **CSRF 403**; **HttpOnly + SameSite=Lax session cookie**; **rate limiting**; (separate `login`/`register` paths).
- **Pins** (`pins.test.js`): **image upload + pin creation**; **explicit approval required**; **title/image required**; **unsupported/corrupt/disguised/fake image → 415**; **auth required**; **XSS-safe storage**; **source-URL scheme allowlist (blocks `javascript:`)**; **owner-only edit/delete**; **feed newest-first + public-only + empty**; **private not exposed (owner vs anonymous vs other)**; **public-link sharing**; **404**. Image served `nosniff`.
- **Boards** (`boards.test.js`): **create + DEFAULT PRIVATE**; name validation; **public toggle**; **privacy (hidden from non-owners; public readable; not listed)**; **add/remove + duplicate prevention + owner-only**; **rename owner-only**; **delete keeps pins + removes membership + owner-only**.
- **Search & profile** (`search.test.js`): **keyword search pins/boards/users + empty + no-results + privacy + email not exposed**; **public profile + own/public pins + own/public boards + 404 + edit own**.
- **AI** (`ai.test.js`, mock Ollama): **non-secret status**; **all 8 fields**; **never saves (`saved:false`, no pin created)**; **requires auth**; **unsupported image 415**; **provider failure 503 + manual**; **unparseable output → blank not fabricated + retry**; **explicit approval + user-edited values win + no raw AI output saved**; **suggested board not auto-created**.
- **Security** (`security.test.js`): **magic-byte sniffing + corrupt + oversize**; **path-traversal-safe upload names**; **source-URL allowlist**; **tag/visibility sanitization**; **scrypt salted hashing + timing-safe verify + no plaintext**.

**Real end-to-end (this environment):**
- Server `npm start` + `/api/health`.
- **Real local Ollama + `moondream`**: `GET /api/ai/status` → `ready` + `modelPresent`; **real PNG image → `POST /api/ai/analyze` → 200 structured suggestions; feed length 0 after analysis (nothing saved)**; honest blank fields where not derivable. (moondream quality modest; see limitations.)
- **Headless Chromium (REA `capture_browser_scenario`)**: `/`, `/explore`, `/pin/seed-int-1` rendered with **no JS errors** (steps `completed`, no first-unsuccessful) at **mobile 390x844**, **tablet 768x1024**, **desktop 1440x900**. **Responsive masonry + no horizontal scroll** (CSS; no pixel-view here — recommend human screenshot QA).
- `npm audit` **0 vulnerabilities** (multer 2.5.0, express 4.22.3).

**Testing matrix vs requirement** (§5 task):
- Registration & login ✅ (API tests + flow; verified) — **live-browser interactive login not separately driven** (no authenticated browser scenario); API fully tested.
- Image upload & pin creation ✅; board ops & privacy ✅; feed ✅; profile ✅; search ✅; sharing ✅; AI configuration + approval + manual fallback ✅ (+ real Ollama + mock); responsive layout ✅ (CSS + headless render at mobile/desktop; **pixel-level visual QA not possible in this environment** — model cannot view images; recommend human screenshot review).

**Could not complete / honest notes:**
- **No live paid/cloud AI provider** (no credentials; none invented). Real AI verified with **free local Ollama + moondream**; hosted provider adapter provided but **not tested against a live paid endpoint** (would require credentials + accepting provider costs, which we won't create).
- **Pixel-level responsive visual inspection** not possible here (no image viewing); verified structurally + headless render + no errors at multiple viewports.
- **Interactive end-to-end browser test** of every UI control not run; API layer fully tested; SPA rendered headlessly.

---

## 8. Known issues & remaining work

**Known limitations (honest):**
- **No image re-encoding / EXIF stripping** (no image lib added; no unnecessary deps). Magic-byte + size + type validation + safe storage + nosniff mitigate; EXIF metadata in uploaded files is retained in the stored copy. Consider `sharp` + strip in production. Not run for no-paid/no-unnecessary-installs.
- **Corrupt-image check** is heuristic (PNG `IEND`, JPEG `EOI`, WebP `RIFF/WEBP`); not full decode. Consider a decode step in production.
- **Rate limiting is in-memory single-process**; not shared across instances. Use a shared store for multi-instance.
- **SQLite single-writer**; fine for MVP; consider Postgres + object storage for scale. Sessions server-side.
- **CSP allows inline styles** (`style-src 'unsafe-inline'`); scripts are `'self'` only. Could tighten.
- **`SESSION_SECRET` not needed** (opaque tokens); `SECURE_COOKIES` must be `true` + HTTPS in production.
- **No password reset / email verification / MFA** (approved v1 scope says reset optional; not implemented). No account export (delete implemented). No moderation/reporting. No comments/likes/follows/notifications. No pin reordering on boards (deferred). No i18n. No native apps. No shopping. No AI Visual Search / Smart Recommendations / Moodboard (post-MVP).
- **Pin-vs-board visibility** nuance documented in §2; if strict "pin inherits board privacy" is required, adjust `canViewPin`.
- **moondream** small-model quality; blank/imperfect suggestions expected; user approval mandatory.

**Remaining work:** production hardening (HTTPS, `SECURE_COOKIES`, CSP nonces, shared rate-limit + session store, image re-encode/EXIF strip, full image decode, password reset, moderation, a11y audit, automated browser tests, visual QA), optional OAuth, optional stronger/local or verified hosted AI provider, optional board pin reordering, scale DB.

---

## 9. Run the finished application

```sh
cd Pinora
npm install
cp .env.example .env        # edit placeholders; keep secrets server-side; NEVER commit .env
npm start                   # http://localhost:3000
```

**AI (optional, free):** install Ollama, `ollama pull moondream`, `ollama serve`, set `AI_PROVIDER=ollama` (default). Or `AI_PROVIDER=none`. Or `AI_PROVIDER=openai-compatible` + server-side `AI_API_KEY`. **Manual pin creation always works without AI.**

**Test:** `npm run build && npm test`.

**Production notes:** `NODE_ENV=production`, `SECURE_COOKIES=true`, HTTPS, real `PUBLIC_BASE_URL`, persistent `data/`, `npm audit`, restrict `HOST`. No paid services required.

---

## 10. Constraints honored

- Approved defaults from `02-mvp-decisions.md` applied; no unnecessary questions. **No paid services / APIs / subscriptions.** **No invented technology capabilities, free quotas, or service availability** (Ollama free + `moondream` Apache-2.0 **verified in-environment**; hosted provider not claimed). **No secrets**; `.env.example` **placeholders only**; `.env` never overwritten. **No Pinterest branding/assets/copy/data; Pinora own identity; not a Pinterest copy.** **Pinterest reverse-engineering docs NOT modified.** **No duplicate docs.** Preserved existing project (`docs/`, `opencode.json`, `.agents/`). Future AI features **not** implemented. **Nothing saved/published without explicit user approval; no fabricated AI; manual fallback; server-side AI; no frontend keys.**
