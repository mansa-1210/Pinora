# Pinora — Product Requirements (MVP Draft)

**Stage:** Product planning. **Document only** — no application code, no scaffolding, no package installs, no build artifacts.

**Pinora is our own Pinterest-*inspired* product, not a copy of Pinterest.** The completed clean-room reverse-engineering in `docs/reverse-engineering/pinterest/` is used **only as reference** for what Pinterest publicly shows and how its logged-out UI is organized. Pinora's scope, naming, structure, routes, and behavior are **our own design decisions**, clearly separated below.

> **Nothing about Pinora has been user-locked yet.** This is a *draft* requirements document. Every product decision that is unclear is listed in **§9 Questions that need my decision before development** as a `[QUESTION]`, **not silently decided on your behalf**. Items marked `[PINORA-DESIGN]` are my conservative proposals **for your review**, not final commitments. **No missing Pinterest behavior is invented.**

**Source reference (not modified):** `docs/reverse-engineering/pinterest/` — `00_README.md`, `01_workflow-and-tooling.md`, `02_interface-and-layout.md`, `03_sitemap-and-navigation.md`, `04_user-workflows.md`, `05_feature-analysis.md`, `06_technical-observations.md`, `07_login-gated-and-inaccessible.md`, `08_ux-assessment.md`, `09_open-questions-and-next-steps.md`, `evidence/INDEX.md`, `evidence/screenshots/` (16 PNGs).

---

## Conventions (how claims are separated)

| Marker | Meaning |
| --- | --- |
| `[PT-OBSERVED]` | **Verified Pinterest observation** from the completed reference docs (`[OBSERVED]` there; non-pixel fact). Used **as reference only**. Source doc cited. Not a requirement to clone Pinterest. |
| `[PT-INFERRED]` | Pinterest fact **inferred** in reference docs (e.g., page name from screenshot filename); **not pixel-verified**. Reference only. |
| `[PT-NOT-ACCESSIBLE]` | Pinterest behavior **not verifiable** from existing evidence. **Not asserted.** Not used as a Pinora requirement. |
| `[PT-LOGIN-REQUIRED]` | Pinterest area requires authentication there; **not accessed, not used as evidence.** |
| `[PINORA-DESIGN]` | **Our own Pinora design decision** (proposal for review). Not a Pinterest fact. |
| `[QUESTION]` | **Unclear product decision — needs your decision before development.** Listed in §9. Not decided on your behalf. |

**Carry-forward note from reference:** in `docs/reverse-engineering/pinterest/`, Pinterest page types (landing/explore/board/profile/shopping/login), scrolled states, and responsive layout are `[INFERRED]` from filenames; **no pixel-level or logged-in Pinterest behavior is treated as verified**. Pinora does **not** copy Pinterest's routes, layout, features, or internals.

---

## 1. Product purpose and target users

### 1.1 Product purpose `[PINORA-DESIGN]`
Pinora is a **standalone, Pinterest-inspired visual inspiration and board-organization web app**. Its purpose is to let people **discover image "pins," collect them into personal boards, organize inspiration, and share curated boards** — built as our own product, not a clone of Pinterest, and **not** reproducing Pinterest's proprietary code, branding, copy, or data.

> **Reference contrast `[PT-OBSERVED]`:** Pinterest's public, logged-out web app at `https://www.pinterest.com/` (`01_workflow-and-tooling.md` §2; `02_interface-and-layout.md`) provides page-based multi-page navigation, scrolling/scrolled states, and (per inferred page names) landing/explore/board/profile/shopping/login pages; it requires authentication for logged-in areas `[PT-LOGIN-REQUIRED]`, and its internals are `[PT-NOT-ACCESSIBLE]`. Pinora borrows *concepts*, not Pinterest's specifics.

### 1.2 Problem it solves `[PINORA-DESIGN]`
People accumulate visual inspiration across sources and lose track of it. Pinora gives a single place to **save, organize, rediscover, and share** image inspiration. (Exact problem framing → `[QUESTION]` Q-PURPOSE-1.)

### 1.3 Target users `[PINORA-DESIGN]`
Primary audience is **not assumed**; see `[QUESTION]`. A conservative first hypothesis for discussion:

- **Individual creators / hobbyists** (design, art, DIY, home, fashion, recipes, travel) saving visual inspiration.
- **Planners / collectors** organizing moodboards and reference boards.
- **Small teams** sharing curated boards read-only. `[QUESTION]` Q-USERS-1 whether teams are in scope for v1.

**Not asserted:** demographics, geography, accessibility needs, or willingness to pay. (Pinterest reference does not establish Pinora's users.)

### 1.4 Non-goals for v1 `[PINORA-DESIGN]`
Not a social network clone; no ads; no shopping/checkout; no proprietary-data reuse; no copying Pinterest branding/copy; no scraping of Pinterest; no reuse of Pinterest user content. (Scope → `[QUESTION]`.)

---

## 2. Main features for the first version (MVP)

**MVP status: `[PINORA-DESIGN]` proposal — not final.** Each item flagged where scope is unclear. **Only verified Pinterest observations are cited as reference; Pinora's own feature set is my design.**

> Reference `[PT-OBSERVED]/[PT-INFERRED]`: Pinterest shows page-based navigation, scrolling, (inferred) landing/explore/board/profile/shopping/login pages, and login page/modal/signup surfaces; it does **not** prove specific Pinora features. Pinterest shopping `[PT-INFERRED]` + checkout `[PT-NOT-ACCESSIBLE]`; not a Pinora MVP requirement.

Proposed conservative MVP (**smallest useful version**; exact cut → `[QUESTION]` Q-MVP-1):

1. **Account** — sign up / log in / log out. `[PINORA-DESIGN]` (auth mechanism → `[QUESTION]` Q-SEC-1). Reference: Pinterest has login page + modal + signup `[PT-OBSERVED]`/`[PT-INFERRED]`, mechanism `[PT-NOT-ACCESSIBLE]`.
2. **Public pin feed / Explore** — grid of pin cards, scrollable. `[PINORA-DESIGN]`. Reference: Pinterest scrolling `[PT-OBSERVED]`, explore `[PT-INFERRED]`; infinite-scroll mechanic `[PT-NOT-ACCESSIBLE]`. Whether v1 feed is chronological vs ranked → `[QUESTION]` Q-FEED-1.
3. **Pin detail** — view a single pin (image + title + description + source link + board it belongs to). `[PINORA-DESIGN]`.
4. **Boards** — create a board; add a pin to a board; view own boards; view a board's pins. `[PINORA-DESIGN]`. Reference: Pinterest board page `[PT-INFERRED]`, semantics `[PT-NOT-ACCESSIBLE]`. Board privacy (public/private) → `[QUESTION]` Q-BOARD-1.
5. **Profile** — own profile + view a public user profile + their boards/pins. `[PINORA-DESIGN]`. Reference: Pinterest profile `[PT-INFERRED]`. Whether pins can be saved directly to profile vs only boards → `[QUESTION]`.
6. **Search** — basic keyword search over pins/boards/users. `[PINORA-DESIGN]`. Reference: Pinterest `01` lists "type search queries" intent `[PT-OBSERVED]`, but no Pinterest search-results evidence `[PT-NOT-ACCESSIBLE]`; Pinora search scope → `[QUESTION]` Q-SEARCH-1. (If MVP search is cut, see §7.)
7. **Responsive layout** — usable on desktop + mobile at minimum. `[PINORA-DESIGN]`. Reference: Pinterest responsive across desktop/tablet/mobile `[PT-OBSERVED]` (landing); reference viewport convention desktop `1440x900`/tablet `768x1024`/mobile `390x844` `[PT-OBSERVED per `01`]`. Exact breakpoints → `[QUESTION]`.

**Explicitly NOT in MVP** (see §7 Postponed): shopping/checkout, ads, recommendations/personalization algorithms, messaging, notifications, comments, likes/reactions, follows graph complexity, pin creation by end users (v1 may seed content; → `[QUESTION]` Q-CONTENT-1), uploads from URL vs file → `[QUESTION]`, etc.

---

## 3. Pages and navigation

**Pinora's own information architecture `[PINORA-DESIGN]`** (not copied from Pinterest routes; Pinterest route strings are `[PT-NOT-ACCESSIBLE]`; only `https://www.pinterest.com/` landing `[PT-OBSERVED]` for Pinterest, irrelevant to Pinora's routes).

> Reference `[PT-OBSERVED]`: Pinterest is page-based multi-page navigation (`02_interface-and-layout.md`, `03_sitemap-and-navigation.md`). Pinora will be page-based; exact Pinora routes are our own design. Specific Pinterest `href`s `[PT-NOT-ACCESSIBLE]`, not used.

### 3.1 Proposed pages (MVP) `[PINORA-DESIGN]`
| Page | Purpose | Auth required? `[PINORA-DESIGN]` | Notes / questions |
| --- | --- | --- | --- |
| Landing / Home | public entry; intro + feed preview + sign up/log in | No (public) | exact content `[QUESTION]` |
| Explore / Feed | scrollable grid of pins | `[QUESTION]` public vs logged-in | feed source `[QUESTION]` Q-FEED-1 |
| Pin detail | single pin view | `[QUESTION]` public vs logged-in | |
| Search results | pins/boards/users matching query | `[QUESTION]` | if search in MVP; else §7 |
| Board detail | a board + its pins | `[QUESTION]` public vs logged-in | board privacy Q-BOARD-1 |
| My boards | list current user's boards | Yes | |
| Create board | create a new board | Yes | |
| Add pin to board | choose board for a pin | Yes | |
| Profile (own) | own profile + boards + pins | Yes | |
| Profile (public) | another user's public profile | `[QUESTION]` | |
| Login | sign in | No | reference Pinterest login page `[PT-OBSERVED]`/`[PT-INFERRED]`, not copied |
| Sign up | create account | No | reference Pinterest signup-footer `[PT-OBSERVED]`/`[PT-INFERRED]`, not copied |
| Settings / Account | edit profile, privacy, delete account | Yes | scope `[QUESTION]`; maybe postponed §7 |
| Not found / error | 404 + error states | n/a | |

### 3.2 Navigation model `[PINORA-DESIGN]`
- Page-based multi-page navigation (not SPA-specific claim).
- Primary nav (header): Home/Feed, Explore, Search, My Boards, Profile, Login/Sign up or Logout. `[PINORA-DESIGN]`. Reference Pinterest header presence `[PT-INFERRED]`, specifics `[PT-NOT-ACCESSIBLE]`.
- Scrolling within feeds/boards. Reference Pinterest scrolled states `[PT-OBSERVED]`. Whether infinite-scroll vs "load more" → `[QUESTION]`.
- **No Pinterest routes copied.** Pinora route strings `[PINORA-DESIGN]`, final routes → `[QUESTION]`.
- Authenticated vs public page split → `[QUESTION]`.

---

## 4. User workflows

**Pinora workflows `[PINORA-DESIGN]`.** Reference Pinterest workflows (`04_user-workflows.md` W1–W8) are **evidence-limited** and Pinterest-specific; Pinora's are our own. (Pinterest interaction details are `[PT-INFERRED]`/`[PT-NOT-ACCESSIBLE]`; not cloned.)

### UW1 — Discover inspiration `[PINORA-DESIGN]`
Guest/user opens feed/explore → scrolls grid → opens a pin → (optionally searches).

### UW2 — Save a pin to a board `[PINORA-DESIGN]`
User opens pin → chooses "save" → selects existing board or creates new board → pin appears in board. *(Core loop.)* Requires auth `[PINORA-DESIGN]`.

### UW3 — Create & organize a board `[PINORA-DESIGN]`
User creates board (name; privacy Q-BOARD-1) → adds pins → reorders/removes pins `[QUESTION]` → views board.

### UW4 — View profile `[PINORA-DESIGN]`
User opens own or a public profile → sees boards + pins.

### UW5 — Search `[PINORA-DESIGN]`
User enters query → results (pins/boards/users) `[QUESTION scope]`. *(If not MVP, postponed §7.)* Reference Pinterest search evidence `[PT-OBSERVED intent]`/`[PT-NOT-ACCESSIBLE results]`, not cloned.

### UW6 — Account `[PINORA-DESIGN]`
Sign up → log in → log out → (edit profile / settings `[QUESTION]`) → delete account `[QUESTION]`.

### UW7 — Share `[PINORA-DESIGN]`
Copy link to pin/board; public boards viewable without login `[QUESTION]`. *(If sharing not MVP, postponed §7.)*

### Pinterest reference (not Pinora requirement) `[PT-*]`
Pinterest W1 reach landing `[PT-OBSERVED]`, W2 scroll `[PT-OBSERVED]`, W3 explore `[PT-INFERRED]`, W4 board `[PT-INFERRED]`, W5 profile `[PT-INFERRED]`, W6 shopping `[PT-INFERRED]`+checkout `[PT-NOT-ACCESSIBLE]`, W7 login/signup `[PT-OBSERVED]/[PT-INFERRED]`+`[PT-LOGIN-REQUIRED]`, W8 search `[PT-OBSERVED intent]`/`[PT-NOT-ACCESSIBLE results]`. Pinora is not required to replicate these; shopping (W6) not in MVP.

---

## 5. Feature descriptions and expected behavior

**`[PINORA-DESIGN]` proposals.** Acceptance criteria in §6. Unclear specifics flagged. **No Pinterest internals claimed; no missing Pinterest behavior invented.**

### F1. Authentication `[PINORA-DESIGN]`
- Sign up, log in, log out. Session persistence. `[QUESTION]` Q-SEC-1 mechanism (email+password? OAuth? etc.); Q-SEC-2 session policy.
- Reference Pinterest login page + modal + signup `[PT-OBSERVED]/[PT-INFERRED]`, mechanism `[PT-NOT-ACCESSIBLE]`, logged-in areas `[PT-LOGIN-REQUIRED]`. Not cloned.

### F2. Public pin feed / Explore `[PINORA-DESIGN]`
- Grid of pin cards (image + title + source + board); scrollable; responsive. `[PINORA-DESIGN]`.
- Feed ordering `[QUESTION]` Q-FEED-1. Public access `[QUESTION]`. Reference Pinterest scrolling `[PT-OBSERVED]`, infinite-scroll `[PT-NOT-ACCESSIBLE]`.

### F3. Pin detail `[PINORA-DESIGN]`
- Show image, title, description, source link (external), owning board, save action. `[PINORA-DESIGN]`. External link safety → security §8.

### F4. Boards `[PINORA-DESIGN]`
- Create board (name + privacy Q-BOARD-1); add pin; remove pin; view board; rename `[QUESTION]`; reorder `[QUESTION]`; delete board `[QUESTION]`. Reference Pinterest board `[PT-INFERRED]`, semantics `[PT-NOT-ACCESSIBLE]`.

### F5. Profile `[PINORA-DESIGN]`
- Own profile + public profile; list boards + pins; edit own profile `[QUESTION]`. Reference Pinterest profile `[PT-INFERRED]`.

### F6. Search `[PINORA-DESIGN]`
- Keyword search; results scope `[QUESTION]` Q-SEARCH-1; no claim of Pinterest's search internals `[PT-NOT-ACCESSIBLE]`. MVP inclusion `[QUESTION]` Q-MVP-1.

### F7. Pin creation `[PINORA-DESIGN]`
- v1 pin creation by users `[QUESTION]` Q-CONTENT-1 (upload image / link / both); vs admin-seeded content. Not asserted from Pinterest.

### F8. Sharing `[PINORA-DESIGN]`
- Share link; public read access `[QUESTION]`. Postpone if unclear §7.

---

## 6. User stories and acceptance criteria

**`[PINORA-DESIGN]`.** Stories map to proposed MVP. Acceptance criteria are **testable targets for our implementation**, not claims about current code (no code exists) nor about Pinterest. Where a precondition is unclear, `[QUESTION]` noted.

### Authentication
- **US-A1:** As a new user, I can sign up so that I have an account.
  - AC: sign-up form; on success, account created + logged in; duplicate/invalid input rejected with clear message; password handling per security §8. `[QUESTION]` Q-SEC-1 mechanism.
- **US-A2:** As a user, I can log in so that I access my boards.
  - AC: valid credentials → session; invalid → error, no session; rate limiting per §8.
- **US-A3:** As a user, I can log out.
  - AC: session invalidated; subsequent protected pages require login.

### Feed / Explore
- **US-F1:** As a visitor, I can see a scrollable grid of pins.
  - AC: responsive grid; image + title + source shown; empty state when no pins; no horizontal scroll; works on mobile + desktop. `[QUESTION]` public vs logged-in.
- **US-F2:** As a user, I can scroll to load more.
  - AC: additional pins load; `[QUESTION]` infinite-scroll vs load-more; no duplicate pins; graceful end-of-list.

### Pin detail
- **US-P1:** As a user, I can open a pin to see details.
  - AC: image, title, description, source link, board shown; external links open safely (rel + scheme checks §8); back navigation works.
- **US-P2:** As a logged-in user, I can save a pin to a board.
  - AC: choose existing or new board; pin added; confirmation; duplicate prevention `[QUESTION]`; can remove from board `[QUESTION]`.

### Boards
- **US-B1:** As a logged-in user, I can create a board.
  - AC: name required + validated; created; appears in My Boards; privacy set `[QUESTION]` Q-BOARD-1.
- **US-B2:** As a user, I can view a board's pins.
  - AC: board name + pins list; empty state; access per privacy `[QUESTION]`.
- **US-B3:** As a board owner, I can add/remove pins.
  - AC: owner-only; reflected immediately; no cross-user edits.
- **US-B4:** As a board owner, I can rename/delete my board. `[QUESTION]` whether in MVP.
  - AC: owner-only; delete removes board (pins retained `[QUESTION]`); confirmation.

### Profile
- **US-PR1:** As a user, I can view my profile + boards + pins. AC: own data only; edit `[QUESTION]`.
- **US-PR2:** As a user, I can view a public profile. `[QUESTION]` public vs private. AC: only public data shown.

### Search `[QUESTION Q-MVP-1 inclusion]`
- **US-S1:** As a user, I can search pins/boards/users. `[QUESTION scope]`. AC: results relevant; empty state; no invented results.

### Sharing `[QUESTION inclusion]`
- **US-SH1:** As a user, I can share a pin/board link. AC: copyable link; respects privacy `[QUESTION]`.

---

## 7. Features that should be postponed

**Postponed beyond v1 `[PINORA-DESIGN]`.** Not in MVP; not claims about Pinterest. (Reference: Pinterest shopping `[PT-INFERRED]` + checkout `[PT-NOT-ACCESSIBLE]`; Pinterest logged-in features `[PT-LOGIN-REQUIRED]`, not used.)

- **Shopping / e-commerce / checkout / payments / pricing.** (Pinterest shopping `[PT-INFERRED]`, checkout `[PT-NOT-ACCESSIBLE]`, login-for-purchase `[PT-LOGIN-REQUIRED]` in reference; Pinora v1 = no shopping.)
- **Ads / sponsored content.**
- **Personalization / recommendation algorithms / ranked feeds.** (Pinterest personalization `[PT-NOT-ACCESSIBLE]`, not verified; Pinora v1 = simple feed.)
- **Social graph depth:** follows, followers, friends, mentions.
- **Engagement:** likes/reactions, comments, replies, reactions on pins.
- **Messaging / DMs.**
- **Notifications (in-app + email + push).**
- **Pin creation pipeline richness:** bulk upload, scraping source URLs, image editing, generated images. (v1 pin creation itself `[QUESTION]` Q-CONTENT-1.)
- **Teams / collaboration / shared-team boards / roles.** `[QUESTION]` whether any team scope in v1.
- **Analytics dashboards for creators.**
- **Mobile native apps** (v1 web responsive only; reference Pinterest responsive `[PT-OBSERVED]`).
- **Internationalization / multi-language.** `[QUESTION]`.
- **Accessibility deep-dive** beyond baseline §8 (postponed auditing; baseline still required).
- **Offline / PWA.**
- **Anything Pinterest marks `[PT-LOGIN-REQUIRED]` or `[PT-NOT-ACCESSIBLE]`.** Not a Pinora source.

---

## 8. Security, privacy, and usability requirements

**`[PINORA-DESIGN]` baseline requirements** (our own; not Pinterest facts; specifics → `[QUESTION]`). No code yet; these are constraints for future development.

### Security `[PINORA-DESIGN]`
- **AuthN/AuthZ:** secure session handling; protected actions require auth; **no broken access control** (users can only modify own content/boards; public read only where privacy allows). `[QUESTION]` Q-SEC-1/Q-BOARD-1.
- **Secrets:** no secrets in client; no hardcoded keys; env-based config. (Not built; requirement.)
- **Passwords:** if password auth chosen `[QUESTION] Q-SEC-1`, store salted hashes (modern KDF); never store plaintext; rate-limit login; no password in logs.
- **Input validation** server-side; output encoding (XSS prevention); safe external-link handling for pin `source` (scheme allowlist, `rel="noopener noreferrer"`, no `javascript:` URLs).
- **CSRF** protection for state-changing requests; secure cookies (`HttpOnly`, `Secure`, `SameSite`) `[QUESTION]`.
- **File/image uploads** (if pin creation `[QUESTION] Q-CONTENT-1`): type/size validation; safe storage; no execution; scanning `[QUESTION]`.
- **HTTPS** required in production.
- **Least privilege**; no proprietary source reuse; no scraping Pinterest; no copying Pinterest branding/copy/data.
- **Logging:** no secrets/PII in logs; audit critical actions `[QUESTION]`.

### Privacy `[PINORA-DESIGN]`
- **Collect minimum necessary data.** `[QUESTION]` what data v1 stores (email? name? avatar? uploads?).
- **No Pinterest data reuse;** no logged-in Pinterest access; no third-party tracking by default.
- **Board privacy:** public vs private `[QUESTION] Q-BOARD-1`; public profile vs private `[QUESTION]`.
- **User control:** export/delete account `[QUESTION]`; clear what's public vs private; no selling data.
- **Retention** `[QUESTION]`.
- **Children/age** `[QUESTION]`.
- **GDPR/other legal** `[QUESTION]` (not a legal opinion).

### Usability `[PINORA-DESIGN]`
- **Responsive** desktop + mobile; reference Pinterest responsive `[PT-OBSERVED]`, exact breakpoints `[QUESTION]`.
- **Accessibility baseline:** semantic HTML, keyboard nav, focus management, alt text for images, color contrast, screen-reader labels; **no claim of Pinterest a11y** `[PT-NOT-ACCESSIBLE]`. WCAG target `[QUESTION]`.
- **Clear states:** empty, loading, error, success; non-destructive confirmations; no invented behavior.
- **Consistent navigation;** preserve user input; safe defaults.
- **Honest UI:** don't present unverified data; label.
- **Performance:** images optimized; lazy load; `[QUESTION]` targets.
- **Tone/copy:** our own; not copying Pinterest copy. `[QUESTION]`.

---

## 9. Questions that need my decision before development

**`[QUESTION]`.** These are **unclear product decisions**; I have **not** decided them on your behalf. Please resolve before development. (Where §2–§8 show a conservative `[PINORA-DESIGN]` proposal, it is for discussion, not a final requirement.) **Separately, Pinterest reference has its own unknowns in `docs/reverse-engineering/pinterest/09_open-questions-and-next-steps.md`; those do not block Pinora but are not treated as verified.**

### Purpose & users
- **Q-PURPOSE-1:** Exact problem framing / value proposition for Pinora?
- **Q-USERS-1:** Who are the target users? Individuals, creators, small teams? Any demographic/accessibility priority?
- **Q-USERS-2:** Is Pinora free? Any paid tier later? (No shopping in v1 proposal.)

### Scope / MVP
- **Q-MVP-1:** Final MVP feature cut. Is proposed §2 list right? Is **search** in v1 or postponed? Is **sharing** in v1? Is **pin creation** in v1?
- **Q-CONTENT-1:** Can users create pins in v1 (upload image? link? both?) or is content admin-seeded for v1?
- **Q-FEED-1:** Feed ordering: chronological vs curated/ranked? Infinite-scroll vs "load more"? Feed public vs logged-in?
- **Q-BOARD-1:** Board privacy: public vs private boards in v1? Default?
- **Q-BOARD-2:** Board management in v1: rename/reorder/remove/delete pin/board?

### Auth & security
- **Q-SEC-1:** Auth mechanism for v1: email+password? OAuth/social? Magic link? Passwordless? `[SECURITY]`
- **Q-SEC-2:** Session policy: duration, refresh, multi-device, logout-all?
- **Q-SEC-3:** Password policy `[if email+password]`; MFA in v1?
- **Q-SEC-4:** Password reset / account recovery in v1?
- **Q-SEC-5:** Account deletion in v1? Data retention/export?
- **Q-SEC-6:** Public vs authenticated page split; anonymous browsing in v1?

### Search
- **Q-SEARCH-1:** If search in v1: scope (pins/boards/users/all)? keyword vs fuzzy? results ranking?

### Content & media
- **Q-MEDIA-1:** Image handling: upload storage, size/type limits, lazy loading, external image sources?
- **Q-MEDIA-2:** External `source` links: allow any https? attribution requirements?
- **Q-MEDIA-3:** Moderation / reporting / takedown? (Not in v1 proposal.)

### Pages & navigation
- **Q-NAV-1:** Final Pinora route names/page list; anything in §3 to add/remove?
- **Q-NAV-2:** Infinite-scroll vs pagination `[Q-FEED-1]`.

### Privacy & legal
- **Q-PRIV-1:** What data is collected/stored in v1?
- **Q-PRIV-2:** Default public vs private for profiles/boards/pins.
- **Q-PRIV-3:** Privacy policy / terms needed before launch? GDPR/other obligations?
- **Q-PRIV-4:** Age/children policy?

### UX & platform
- **Q-UX-1:** Responsive targets (desktop + mobile minimum)? exact breakpoints? reference uses `1440x900/768x1024/390x844`.
- **Q-UX-2:** Accessibility target (e.g., WCAG 2.2 AA)?
- **Q-UX-3:** Empty/error/loading copy + tone; our own copy.
- **Q-UX-4:** Internationalization in v1?
- **Q-PLAT-1:** v1 web only (responsive) vs native apps?

### Teams / collaboration
- **Q-TEAM-1:** Single-user v1 vs shared/team boards vs roles? (Postponed proposal §7.)

### Pinterest-reference caveats (do not treat as verified Pinora requirements)
- **Q-REF-1:** Confirm we are **not** copying Pinterest layout/routes/branding/copy/features; Pinterest specifics are `[PT-INFERRED]`/`[PT-NOT-ACCESSIBLE]`.
- **Q-REF-2:** Pinterest pixel-level and logged-in behavior are **not verified** in reference; do we need any additional logged-out reference evidence, or is verified-only sufficient? (No logged-in access; no bypass.)
- **Q-REF-3:** Pinterest shopping `[PT-INFERRED]` + checkout `[PT-NOT-ACCESSIBLE]`; confirm shopping stays **postponed**.

---

## 10. Constraints honored in this document

- **Pinora is our own Pinterest-inspired product, not a copy.**
- **Pinterest reference used only as reference;** verified Pinterest observations `[PT-OBSERVED]` separated from Pinora design `[PINORA-DESIGN]`.
- **No missing Pinterest behavior invented;** `[PT-NOT-ACCESSIBLE]`/`[PT-LOGIN-REQUIRED]` not asserted.
- **Unclear product decisions listed as `[QUESTION]`, not decided on your behalf.**
- **No application code; no scaffolding; no package installs.**
- **Existing Pinterest documentation not modified.**
- This document does not create/alter any project files other than `docs/pinora/01-product-requirements.md`.

## Source map

- Pinterest reference root: `docs/reverse-engineering/pinterest/`
- Step 0 tooling/workflow: `01_workflow-and-tooling.md`
- Interface/layout: `02_interface-and-layout.md`
- Sitemap/navigation: `03_sitemap-and-navigation.md`
- User workflows: `04_user-workflows.md`
- Feature analysis: `05_feature-analysis.md`
- Technical observations: `06_technical-observations.md`
- Login-gated/inaccessible: `07_login-gated-and-inaccessible.md`
- UX assessment: `08_ux-assessment.md`
- Open questions/next steps (Pinterest): `09_open-questions-and-next-steps.md`
- Evidence index + screenshots: `evidence/INDEX.md`, `evidence/screenshots/`
- **New (this stage):** `docs/pinora/01-product-requirements.md`
- **AI features (this stage):** `# AI FEATURES — PRIORITY 1` appended below; **AI Pin Understanding** = first AI feature in MVP (user-directed). See also `docs/pinora/02-mvp-decisions.md`.

---

# AI FEATURES — PRIORITY 1

> **User-directed.** **AI Pin Understanding** is Pinora's **first AI feature** and is included in the **first-version MVP** (this instruction overrides the earlier "no AI" assumption; it does **not** override other unresolved `[QUESTION]`s). This is a **product requirement**, **not** a claim about existing code (none exists) and **not** a claim that any specific AI provider is free or available. No application code; no scaffolding; no installs. Unclear product decisions are `[QUESTION]`, **not** decided on your behalf. **No technology capability, free API quota, or service availability is invented.**

**Pinora reference honesty carried forward:** Pinterest reference (`docs/reverse-engineering/pinterest/`) provides **no** verified Pinterest AI feature; nothing below is a Pinterest observation. All AI items are `[PINORA-DESIGN]`. Pinterest reverse-engineering docs are **not** modified.

## AI-PIN-1. Feature: AI Pin Understanding `[PINORA-DESIGN]`

**First AI feature in MVP.** When a user uploads an image (for a new pin `[QUESTION Q-CONTENT-1]`, or for analysis `[QUESTION]`), Pinora AI analyzes its **visual content** and **generates suggestions**. The user reviews, can **edit**, can **regenerate**, and must **approve** before anything is saved or published.

### AI-PIN-1.1 Generated outputs `[PINORA-DESIGN]`
On analysis, AI suggests (each editable; none auto-applied):
1. **Image title**
2. **Image description**
3. **Relevant tags and keywords**
4. **Main objects and subjects**
5. **Dominant colors**
6. **Visual style or aesthetic**
7. **Suggested category**
8. **Suggested board, where appropriate** (only if a suitable existing board context exists; otherwise omitted `[QUESTION]`; never auto-save to a board)

### AI-PIN-1.2 Expected workflow `[PINORA-DESIGN]`
1. **User uploads an image** (`[QUESTION Q-CONTENT-1]` upload mechanism; `[QUESTION Q-MEDIA-1]` storage/limits).
2. **AI analyzes visual content** (server-side; see AI-PIN-1.5).
3. **AI displays generated information** (title, description, tags/keywords, objects/subjects, dominant colors, style/aesthetic, suggested category, suggested board where appropriate).
4. **User can edit** any field **and/or regenerate** suggestions.
5. **User approves** the information.
6. **Pin is saved with the approved details.**

### AI-PIN-1.3 Core requirement — no saving/publishing without approval `[PINORA-DESIGN]`
- **Never save or publish AI-generated information without explicit user approval.**
- AI output is a **suggestion only**; saving uses the **user-approved** (possibly edited) values.
- No auto-publish; no auto-save; no auto-add-to-board.
- If user rejects/regenerates, nothing is persisted from the rejected suggestion.

### AI-PIN-1.4 Functional requirements `[PINORA-DESIGN]`
- **FR-AI-1:** On image upload, trigger AI analysis (timing `[QUESTION]`; recommend automatic-then-review; see `02-mvp-decisions.md`).
- **FR-AI-2:** Produce all fields in AI-PIN-1.1 where derivable; **omit** fields not derivable rather than fabricate; mark low-confidence suggestions `[QUESTION]`/uncertain.
- **FR-AI-3:** **Do not invent** content not supported by the image; no false claims.
- **FR-AI-4:** User can **edit** each generated field.
- **FR-AI-5:** User can **regenerate** (re-run analysis); regeneration replaces suggestions, not user-approved/saved data, without confirmation `[QUESTION]`.
- **FR-AI-6:** Explicit **approve/confirm** step before save; save only approved values.
- **FR-AI-7:** Suggested board **only where appropriate**; user picks final board; never auto-save.
- **FR-AI-8:** **Loading**, **failure**, **retry**, **unsupported-image** states (see AI-PIN-1.6).
- **FR-AI-9:** **Modular AI architecture** for future AI features (see AI-PIN-1.5).
- **FR-AI-10:** **Privacy/security** for uploaded images + generated data (see AI-PIN-1.7).

### AI-PIN-1.5 Architecture & provider (modular; honest) `[PINORA-DESIGN]`
- **Modular AI architecture:** isolate AI behind a **provider-agnostic interface/module** (e.g., `AiPinUnderstanding` service) so providers/features can be swapped; keep UI decoupled; allow **future AI features** (Visual Search, Smart Recommendations, AI Moodboard Generation — see AI-PIN-1.8) without reworking core.
- **Server-side handling of AI requests;** **never expose API keys in frontend code**; keys via server env/secret store; least privilege. `[QUESTION]` hosting/runtime.
- **Backend proxies AI provider**; client never calls provider directly with secrets.
- **Free / free-tier options considered:** recommend **free-to-build**, prefer a provider with a **currently available free tier** *if one exists at build time*; **verify current quotas/pricing/availability before relying**; **do not assume guaranteed free quotas**; provide **paid fallback** `[QUESTION]`; budget for cost. **No specific free API quota, provider, or service availability is asserted.**
- **Usage limits & fallback if free AI unavailable:** rate-limit per user; cap requests; graceful **degradation** — AI suggestions are **optional**; if AI service unavailable/quota exhausted, **still allow manual pin creation** + clear message + retry later; no hard block on saving. `[QUESTION]` exact limits.
- **No invented technology capabilities.** Specific provider choice, model, quota, hosting `[QUESTION]`; decide later (see `02-mvp-decisions.md`).

### AI-PIN-1.6 Loading, failure, retry, unsupported-image states `[PINORA-DESIGN]`
- **Loading:** show progress/spinner; **don't block** manual editing indefinitely; keep image visible; allow cancel `[QUESTION]`.
- **Failure:** clear error; **retry**; fall back to manual entry; **never** save partial/empty AI output as approved; preserve user's image + any manual input.
- **Retry:** explicit retry button + optional auto-retry with backoff `[QUESTION]`; no infinite retry; respect usage limits.
- **Unsupported image:** reject/unsupported states for unsupported format/size/corrupt/no-recognizable-content; explain; allow manual entry; **don't** fabricate analysis. (Image type/size policy `[QUESTION Q-MEDIA-1]`.)
- **Empty/no-suggestion:** field left blank + editable; not an error.

### AI-PIN-1.7 Privacy & security for uploaded images `[PINORA-DESIGN]`
- **Protect uploaded images + user privacy.**
- Minimize data sent to AI provider; **only what's needed** for analysis; **no proprietary-source reuse**; no scraping.
- **Secure transport (HTTPS);** secure storage; access control (owner-only); **no secrets in frontend**; AI keys server-side.
- **No logging of image content/PII**; safe handling in logs; data retention `[QUESTION]`.
- **User privacy/data handling `[QUESTION]`:** does image go to third-party AI provider? consent? retention? delete-on-request? Do we train on user data? (Recommend: no training on user data; document provider handling; see `02-mvp-decisions.md`.)
- **Generated data** treated as suggestion; user-approved values stored with pin; same privacy rules as pin data.

### AI-PIN-1.8 Future AI features (NOT first-version commitments) `[PINORA-DESIGN]`
The modular architecture should allow these **later**, **not** first-version commitments **unless approved** `[QUESTION]` (approval tracked in `02-mvp-decisions.md` `[NEEDS-USER-APPROVAL]`):
- **Visual Search** (find pins similar to an image).
- **Smart Recommendations** (personalized/similar pin/board suggestions).
- **AI Moodboard Generation** (AI-generated board/moodboard from a theme/image).

### AI-PIN-1.9 Acceptance criteria (testable targets for our implementation; no claims about current code/Pinterest) `[PINORA-DESIGN]`
- **AC-AI-1:** User uploads image → AI returns suggestions for title, description, tags/keywords, objects/subjects, dominant colors, style/aesthetic, suggested category, suggested board (where appropriate).
- **AC-AI-2:** Loading state shown during analysis; manual path remains available.
- **AC-AI-3:** Failure state shown on AI error; **retry** works; manual entry fallback works; nothing saved on failure.
- **AC-AI-4:** Unsupported/corrupt/oversized/unsupported-format image → clear unsupported state; no fabricated analysis; manual entry still possible.
- **AC-AI-5:** Every generated field is **editable**.
- **AC-AI-6:** **Regenerate** re-runs analysis; doesn't overwrite user-approved/saved data without confirmation.
- **AC-AI-7:** **Explicit approve** required; **nothing saved or published without user approval.**
- **AC-AI-8:** Pin saved with **approved** (edited or accepted) values.
- **AC-AI-9:** Suggested board only where appropriate; final board choice by user; no auto-save.
- **AC-AI-10:** No field fabricated; underivable fields omitted/blank.
- **AC-AI-11:** AI requests handled **server-side**; **no API keys in frontend**; keys secure.
- **AC-AI-12:** If AI unavailable/quota exhausted → clear message + retry + **manual fallback**; pin creation not hard-blocked.
- **AC-AI-13:** Uploaded image privacy respected; no PII/secrets in logs; minimal data to provider; `[QUESTION]` retention/consent.
- **AC-AI-14:** AI module is provider-agnostic; swapping provider doesn't require UI rework; future AI features can plug in.

### AI-PIN-1.10 Decisions still needing approval `[QUESTION]`
Unclear items are **not** decided here; see `docs/pinora/02-mvp-decisions.md` (dedicated AI section) and §9:
- AI provider/model + free-tier verification + cost `[QUESTION]`.
- Automatic vs on-demand analysis `[QUESTION]`.
- Exact usage limits + fallback `[QUESTION]`.
- Image retention/consent/data handling `[QUESTION]`.
- Pin creation/upload scope `[QUESTION Q-CONTENT-1]` / `[QUESTION Q-MEDIA-1]`.
- Suggested-board context source `[QUESTION]`.
- Regenerate overwrite policy `[QUESTION]`.
- Unsupported-image policy `[QUESTION Q-MEDIA-1]`.
- Whether AI Pin Understanding requires login `[QUESTION Q-SEC-6]`.

**Constraints honored:** no app code; no scaffolding; no installs; Pinterest reference not modified; no invented Pinterest behavior; **no invented technology capabilities, free API quotas, or service availability**; unclear → `[QUESTION]`; **nothing saved/published without user approval**.
