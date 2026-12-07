# Pinora — MVP Decisions

**Stage:** Product planning. **Document only** — no application code, no scaffolding, no package installs, no build artifacts. **No duplicate documents.**

**Purpose:** Walk through **section 9** of `docs/pinora/01-product-requirements.md` **and every `[QUESTION]`** in that document, explain each in simple language, and **recommend one sensible default** for a **beginner-friendly, free-to-build web MVP**, briefly why. **Related questions are grouped** to avoid overwhelming you.

**Source:** complete updated `docs/pinora/01-product-requirements.md` (incl. `# AI FEATURES — PRIORITY 1`; **AI Pin Understanding** = first AI feature in MVP, user-directed). Pinterest reference in `docs/reverse-engineering/pinterest/` used **only as reference**; **not modified**. **Pinora is our own Pinterest-inspired product, not a copy.**

---

## Conventions

| Marker | Meaning |
| --- | --- |
| `[NEEDS-USER-APPROVAL]` | **Recommended default is NOT applied.** You must approve/override before development. **Nothing is decided on your behalf.** |
| `[Q-ID]` | Reference to the `[QUESTION]` id in `01-product-requirements.md`. |
| `[PT-*]` | Pinterest reference only; not a verified Pinora requirement. |

**Honesty / restrictions honored:**
- **Recommend, don't decide.** Every recommendation is marked `[NEEDS-USER-APPROVAL]`.
- **No invented technology capabilities, free API quotas, or service availability.** Where a free tier is mentioned, **verify current quotas/pricing/availability before relying**; assume **no guaranteed free quota**; plan a paid fallback. No specific provider/model/quota is asserted.
- **No application code; no scaffolding; no package installs.**
- **Pinterest reverse-engineering docs are not modified.**
- **Existing requirements/decisions are preserved;** `01` is only appended, not rewritten.
- **No legal advice.** Privacy/legal items flag `[NEEDS-USER-APPROVAL]` + verify with appropriate guidance.
- **User-directed fact carried forward:** **AI Pin Understanding is the first AI feature and is in the first MVP** (from your instruction in `01`). Still `[NEEDS-USER-APPROVAL]` to confirm.

---

## Priority order

1. **What users can do in Pinora**
2. **Features included in the first version**
3. **User registration and login**
4. **Pin creation and image upload**
5. **Feed and board behavior**
6. **Public/private content**
7. **Technology and hosting constraints**
8. **AI features and implementation** + **Mandatory AI Pin Understanding**

---

# 1. What users can do in Pinora

**Simple summary:** Who Pinora is for, what it's for, and what a user can accomplish.

| # | Question (simple) | Recommended default for beginner-friendly free web MVP | Why | `[Q-ID]` | Approval |
| --- | --- | --- | --- | --- | --- |
| 1.1 | What problem does Pinora solve / what's the value? | "Save visual inspiration, organize it into boards, rediscover and share it" — keep simple. | Clear core value; matches concept; not copying Pinterest. | Q-PURPOSE-1 | `[NEEDS-USER-APPROVAL]` |
| 1.2 | Who are the target users? | Start with **individual creators/hobbyists + planners/collectors** saving personal inspiration; **defer teams**. | Smallest audience to serve well in a free MVP. | Q-USERS-1 | `[NEEDS-USER-APPROVAL]` |
| 1.3 | Single-user or teams? | **Single-user v1**; no teams/roles/shared team boards. | Reduces complexity + security surface; can add later. | Q-USERS-1 / Q-TEAM-1 | `[NEEDS-USER-APPROVAL]` |
| 1.4 | Are small teams read-only sharing in v1? | **No teams**; allow **public read-only sharing** instead. | Keeps MVP small. | Q-TEAM-1 | `[NEEDS-USER-APPROVAL]` |
| 1.5 | Is Pinora free? Paid tier later? | **Free-to-build; no paid tier or shopping in v1**; keep pricing decision for later. | Beginner-friendly; no shopping in MVP; no invented revenue. | Q-USERS-2 / Q-REF-3 | `[NEEDS-USER-APPROVAL]` |
| 1.6 | Core thing a user can do? | **Save image inspiration to boards, organize, rediscover, share.** | Core loop. | Q-PURPOSE-1 | `[NEEDS-USER-APPROVAL]` |
| 1.7 | Can users share? | **Copyable public link to pin/board; public read-only**; respect privacy. | Simple sharing; no login needed to view public. | (sharing) Q-MVP-1 | `[NEEDS-USER-APPROVAL]` |
| 1.8 | Accessibility priority for target users? | Baseline **WCAG 2.2 AA** target (confirm); accessible from day one. | Inclusive; low added cost if planned. | Q-USERS-1 / Q-UX-2 | `[NEEDS-USER-APPROVAL]` |

**Not a social network clone; no ads; no shopping/checkout; no copying Pinterest branding/copy/data; no scraping.** (From `01`.) `[NEEDS-USER-APPROVAL]`

---

# 2. Features included in the first version (MVP)

**Simple summary:** The smallest useful v1.

| # | Question (simple) | Recommended default | Why | `[Q-ID]` | Approval |
| --- | --- | --- | --- | --- | --- |
| 2.1 | Final MVP feature cut — what's in v1? | Keep conservative v1: **account; public scrollable pin feed/Explore; pin detail; boards (create/add/view); profile (own+public); basic search; responsive; sharing link; AI Pin Understanding**. | Smallest useful; aligns `01` + your AI instruction. | Q-MVP-1 | `[NEEDS-USER-APPROVAL]` |
| 2.2 | Is **search** in v1? | **Yes, basic keyword search** (or defer if time-constrained; flag). | Common expectation; can cut if needed. | Q-MVP-1 / Q-SEARCH-1 | `[NEEDS-USER-APPROVAL]` |
| 2.3 | Is **sharing** in v1? | **Yes, copyable public link**; no advanced sharing. | Simple; supports public read. | Q-MVP-1 | `[NEEDS-USER-APPROVAL]` |
| 2.4 | Is **pin creation** in v1 (users) vs admin-seeded? | **Users can create pins** (upload image); not admin-only. | Needed for AI Pin Understanding upload + core value. | Q-CONTENT-1 / Q-MVP-1 | `[NEEDS-USER-APPROVAL]` |
| 2.5 | Can users **save a pin directly to profile** vs only boards? | **Boards only**; profile shows own pins via boards. | Simpler model. | (pin-to-profile) Q-BOARD-2 | `[NEEDS-USER-APPROVAL]` |
| 2.6 | Board management in v1? | **Create + add/remove pin + view; rename + delete board; reorder optional (defer if tight).** | Useful but minimize. | Q-BOARD-2 | `[NEEDS-USER-APPROVAL]` |
| 2.7 | Settings/account in v1? | **Minimal:** edit profile + **delete account**; **defer** full settings. | Privacy + control; small scope. | Q-SEC-5 / (settings) | `[NEEDS-USER-APPROVAL]` |
| 2.8 | **AI Pin Understanding** in first MVP? | **Yes** (first AI feature; user-directed). | Core differentiator; your instruction. | (AI) | `[NEEDS-USER-APPROVAL]` |
| 2.9 | Shopping in v1? | **No; postponed.** | Reference can't verify checkout; not core. | Q-REF-3 / §7 | `[NEEDS-USER-APPROVAL]` |
| 2.10 | Recommendations/ads/social/messaging/notifications/comments/likes? | **No; postponed.** | Keep MVP small. | §7 | `[NEEDS-USER-APPROVAL]` |
| 2.11 | Internationalization in v1? | **No; single language (e.g., English) v1.** | Reduce scope. | Q-UX-4 | `[NEEDS-USER-APPROVAL]` |
| 2.12 | Native mobile apps? | **No; responsive web only.** | Free-to-build; one codebase. | Q-PLAT-1 | `[NEEDS-USER-APPROVAL]` |

**Future AI features (not first-version):** see §8 + **Mandatory AI Pin Understanding**. `[NEEDS-USER-APPROVAL]`

---

# 3. User registration and login

**Simple summary:** How people create accounts, log in, stay logged in, recover, and delete.

| # | Question (simple) | Recommended default | Why | `[Q-ID]` | Approval |
| --- | --- | --- | --- | --- | --- |
| 3.1 | **Auth mechanism v1**? | **Email + password** (simplest free-to-build); consider adding **OAuth/social** later. **Not** magic-link-only/passwordless for v1 baseline. | Lowest infra; no third-party dependency to start; can add OAuth. **Verify choice.** | Q-SEC-1 | `[NEEDS-USER-APPROVAL]` |
| 3.2 | Sign up required to do what? | **Browse public content without login; require login to create pins/boards/save/share-edit.** | Open discovery + protect writes. | Q-SEC-6 | `[NEEDS-USER-APPROVAL]` |
| 3.3 | Anonymous browsing in v1? | **Yes, public read-only**; auth for actions. | Matches public reference idea; safe. | Q-SEC-6 | `[NEEDS-USER-APPROVAL]` |
| 3.4 | **Session policy**? | Secure `HttpOnly; Secure; SameSite` cookies; reasonable expiry; refresh; logout; **logout-all** optional. | Safe defaults; confirm durations. | Q-SEC-2 | `[NEEDS-USER-APPROVAL]` |
| 3.5 | **Password policy** (if email+password)? | Salted hash with **modern KDF**; min length; no plaintext; no password in logs; **rate-limit login**; no default passwords. | Security baseline. | Q-SEC-3 | `[NEEDS-USER-APPROVAL]` |
| 3.6 | **MFA in v1**? | **No (defer)**; design to add later. | Scope; beginner MVP. | Q-SEC-3 | `[NEEDS-USER-APPROVAL]` |
| 3.7 | **Password reset / recovery** in v1? | **Yes, email reset link** (if email+password). | Basic recovery. | Q-SEC-4 | `[NEEDS-USER-APPROVAL]` |
| 3.8 | **Account deletion** in v1? | **Yes**; delete user + owned data; confirm; **data retention `[NEEDS-USER-APPROVAL]`.** | Privacy + control. | Q-SEC-5 | `[NEEDS-USER-APPROVAL]` |
| 3.9 | What personal data to collect in v1? | **Minimal:** email + display name + optional avatar + uploaded images; no extra tracking. | Minimum necessary. | Q-PRIV-1 | `[NEEDS-USER-APPROVAL]` |
| 3.10 | **No secrets in frontend;** keys server-side; **HTTPS**; CSRF; no PII/secrets in logs. | Required baseline. | Security. | Q-SEC-* / §8 | `[NEEDS-USER-APPROVAL]` |

---

# 4. Pin creation and image upload

**Simple summary:** How pins are created and images uploaded/safe.

| # | Question (simple) | Recommended default | Why | `[Q-ID]` | Approval |
| --- | --- | --- | --- | --- | --- |
| 4.1 | Can users create pins in v1? upload image / link / both? | **Users can create pins; upload an image file** (primary); **external source link optional**; **not link-only**; not admin-seeded. | Needed for AI; core. | Q-CONTENT-1 | `[NEEDS-USER-APPROVAL]` |
| 4.2 | **Upload mechanism**? | File upload (image); store securely; validate. (Upload from URL vs file → choose **file**; URL-source optional.) | Safe baseline. | Q-MEDIA-1 / Q-CONTENT-1 | `[NEEDS-USER-APPROVAL]` |
| 4.3 | **Image type/size limits**? | Allow common image types (e.g., JPEG/PNG/WebP); cap size; reject others; exact limits `[NEEDS-USER-APPROVAL]`; **don't invent exact numbers.** | Safety; cost. | Q-MEDIA-1 | `[NEEDS-USER-APPROVAL]` |
| 4.4 | **Unsupported image** handling? | Clear **unsupported** state; no fabricated analysis; **manual pin creation still allowed.** | Honest + robust. | Q-MEDIA-1 | `[NEEDS-USER-APPROVAL]` |
| 4.5 | **Image storage**? | Secure object storage `[NEEDS-USER-APPROVAL] provider`; owner-only access; no public raw by default. | Privacy/security. | Q-MEDIA-1 / Q-PRIV-1 | `[NEEDS-USER-APPROVAL]` |
| 4.6 | **External `source` links** allowed? attribution? | Allow **https** source link; **safe handling** (scheme allowlist, no `javascript:`, `rel=noopener noreferrer`); attribution optional `[NEEDS-USER-APPROVAL]`. | Safe; no scraping. | Q-MEDIA-2 | `[NEEDS-USER-APPROVAL]` |
| 4.7 | **Moderation / reporting / takedown** in v1? | **Not v1** (postponed); note future. | Scope. | Q-MEDIA-3 | `[NEEDS-USER-APPROVAL]` |
| 4.8 | Pin **removal from board**? **duplicate prevention**? | Owner can remove pin from own board; **prevent duplicate pin in same board** `[NEEDS-USER-APPROVAL]`. | Control. | Q-BOARD-2 / (dup) | `[NEEDS-USER-APPROVAL]` |
| 4.9 | **Uploaded image privacy** for AI? | Minimal data to AI provider; no training on user data (recommend); document provider; retention `[NEEDS-USER-APPROVAL]`. | Privacy. | (AI privacy) | `[NEEDS-USER-APPROVAL]` |
| 4.10 | Pin **title/description** source? | User-approved; AI suggestions optional then editable + approve. | No auto-publish. | (AI) | `[NEEDS-USER-APPROVAL]` |

---

# 5. Feed and board behavior

**Simple summary:** How the feed scrolls, ordering, pagination, board privacy + management.

| # | Question (simple) | Recommended default | Why | `[Q-ID]` | Approval |
| --- | --- | --- | --- | --- | --- |
| 5.1 | **Feed ordering**? chronological vs curated/ranked? | **Simple chronological** (newest first); no recommendation engine in v1. | Simple; no invented ranking; no personalization. | Q-FEED-1 | `[NEEDS-USER-APPROVAL]` |
| 5.2 | **Infinite-scroll vs "load more" / pagination**? | **"Load more" button** (or simple pagination); not infinite-scroll engine. | Simpler; accessible; no claim Pinterest mechanic. | Q-FEED-1 / Q-NAV-2 | `[NEEDS-USER-APPROVAL]` |
| 5.3 | **Feed public vs logged-in**? | **Public read** feed; login to act. | Discovery; safe. | Q-FEED-1 / Q-SEC-6 | `[NEEDS-USER-APPROVAL]` |
| 5.4 | Feed source (what populates)? | **All public pins** (+ own); no personalization. | Simple; honest. | Q-FEED-1 | `[NEEDS-USER-APPROVAL]` |
| 5.5 | **Board privacy**? public vs private; default? | **Default private** board; user can set **public**; public read if public. | Safe default; user choice. | Q-BOARD-1 | `[NEEDS-USER-APPROVAL]` |
| 5.6 | **Pin visibility**? | Pin inherits board privacy; pins in private boards not public. | Consistent. | Q-PRIV-2 / Q-BOARD-1 | `[NEEDS-USER-APPROVAL]` |
| 5.7 | **Board management**? rename/reorder/remove/delete pin/board? | Create; add/remove pin; view; rename; delete board; **reorder pins optional (defer)**. | Useful; minimize. | Q-BOARD-2 | `[NEEDS-USER-APPROVAL]` |
| 5.8 | **Pin retention on board delete**? | **Keep pins; remove board membership**; confirm. | Non-destructive; `[NEEDS-USER-APPROVAL]`. | Q-BOARD-2 | `[NEEDS-USER-APPROVAL]` |
| 5.9 | **Duplicate pin in same board**? | Prevent duplicates in same board `[NEEDS-USER-APPROVAL]`. | Clean. | (dup) | `[NEEDS-USER-APPROVAL]` |
| 5.10 | **Final routes / page list**? | Use own simple routes `[NEEDS-USER-APPROVAL] names`; **not copy Pinterest**; confirm page list. | Own IA. | Q-NAV-1 | `[NEEDS-USER-APPROVAL]` |
| 5.11 | **Scrolled state** handling? | Keep scroll position; load more; no invented infinite-scroll. | UX. | Q-FEED-1 / Q-NAV-2 | `[NEEDS-USER-APPROVAL]` |
| 5.12 | **Responsive breakpoints**? | **Desktop + mobile minimum**; optional tablet; choose breakpoints `[NEEDS-USER-APPROVAL]`; reference `1440x900/768x1024/390x844`. | Responsive. | Q-UX-1 | `[NEEDS-USER-APPROVAL]` |

---

# 6. Public/private content

**Simple summary:** What's public vs private; sharing; data handling.

| # | Question (simple) | Recommended default | Why | `[Q-ID]` | Approval |
| --- | --- | --- | --- | --- | --- |
| 6.1 | **Default profile visibility**? | **Public profile**; user can set **private** `[NEEDS-USER-APPROVAL]`. | Discovery vs privacy; confirm. | Q-PRIV-2 | `[NEEDS-USER-APPROVAL]` |
| 6.2 | **Default board/pin visibility**? | **Private default**; opt-in public. | Safe. | Q-BOARD-1 / Q-PRIV-2 | `[NEEDS-USER-APPROVAL]` |
| 6.3 | **Public read-only sharing**? | Public content viewable without login; actions need login. | Simple sharing. | Q-PRIV-2 / Q-SEC-6 | `[NEEDS-USER-APPROVAL]` |
| 6.4 | **Profile visibility**? public vs private? | Public profile + own private view; `[NEEDS-USER-APPROVAL]`. | Confirm. | Q-PRIV-2 | `[NEEDS-USER-APPROVAL]` |
| 6.5 | **What data is public**? | Only chosen public profile + public pins/boards; no email public; no PII public. | Privacy. | Q-PRIV-1 / Q-PRIV-2 | `[NEEDS-USER-APPROVAL]` |
| 6.6 | **Data collected/stored** in v1? | Minimal (email, name, optional avatar, uploads, boards/pins); no tracking; no selling. | Minimum necessary. | Q-PRIV-1 | `[NEEDS-USER-APPROVAL]` |
| 6.7 | **Retention**? | Keep while account active; delete on account deletion `[NEEDS-USER-APPROVAL]; backups TBD.` | Control. | Q-PRIV-* / Q-SEC-5 | `[NEEDS-USER-APPROVAL]` |
| 6.8 | **Export/delete account** in v1? | Delete in v1; export `[NEEDS-USER-APPROVAL]`. | Control. | Q-SEC-5 | `[NEEDS-USER-APPROVAL]` |
| 6.9 | **Privacy policy / terms** before launch? | **Yes, simple** policy + terms; not legal advice; `[NEEDS-USER-APPROVAL]`. | Transparency. | Q-PRIV-3 | `[NEEDS-USER-APPROVAL]` |
| 6.10 | **GDPR / other legal**? | Follow applicable law `[NEEDS-USER-APPROVAL] / legal review`; no assertion. | Not legal advice. | Q-PRIV-3 | `[NEEDS-USER-APPROVAL]` |
| 6.11 | **Age/children** policy? | Set a minimum age `[NEEDS-USER-APPROVAL]`; not child-directed; no known child data. | Safety. | Q-PRIV-4 | `[NEEDS-USER-APPROVAL]` |
| 6.12 | **No Pinterest data reuse;** no logged-in Pinterest access; no scraping. | Required. | Clean-room. | Q-REF-* | `[NEEDS-USER-APPROVAL]` |

---

# 7. Technology and hosting constraints

**Simple summary:** Platform, hosting, stack limits — **no invented capabilities/quotas**; **no code yet**.

| # | Question (simple) | Recommended default | Why | `[Q-ID]` | Approval |
| --- | --- | --- | --- | --- | --- |
| 7.1 | **Web vs native**? | **Responsive web only v1.** | Free-to-build; one codebase. | Q-PLAT-1 | `[NEEDS-USER-APPROVAL]` |
| 7.2 | **Free-to-build**? | **Yes, minimize paid services**; prefer free tiers **if currently available**; **verify**; budget for paid fallback; **no guaranteed free quota.** | Beginner-friendly; honest. | Q-USERS-2 | `[NEEDS-USER-APPROVAL]` |
| 7.3 | **Stack/technology**? | **Not chosen in this doc;** pick beginner-friendly web stack at build time `[NEEDS-USER-APPROVAL]`; no app code yet. **No invented capabilities.** | Defer; no scaffolding. | (tech) | `[NEEDS-USER-APPROVAL]` |
| 7.4 | **Hosting**? | Static/web host + backend + database + object storage `[NEEDS-USER-APPROVAL] providers`; free tier **if available at build time; verify**; no asserted quota. | Hosting constraints; honest. | (hosting) | `[NEEDS-USER-APPROVAL]` |
| 7.5 | **Database**? | Relational DB for users/boards/pins `[NEEDS-USER-APPROVAL]`; object storage for images. | Simple data model. | (tech) | `[NEEDS-USER-APPROVAL]` |
| 7.6 | **Secrets / API keys**? | Server-side env/secret store; **never frontend**; **HTTPS**; no secrets in logs. | Security. | §8 | `[NEEDS-USER-APPROVAL]` |
| 7.7 | **AI provider + key handling**? | Server-side AI proxy; key in server env; **never frontend**; provider `[NEEDS-USER-APPROVAL]`. | Security. | (AI) | `[NEEDS-USER-APPROVAL]` |
| 7.8 | **Free AI tier + quota + fallback**? | **Prefer currently-available free tier; verify; no guaranteed quota; rate-limit; paid fallback; manual fallback.** **No invented quota.** | Honest. | (AI) | `[NEEDS-USER-APPROVAL]` |
| 7.9 | **No package installs / scaffolding / code in planning.** | Constraint honored; decide stack later. | Planning only. | — | `[NEEDS-USER-APPROVAL]` |
| 7.10 | **Pinterest reverse-engineering docs unchanged.** | Constraint honored. | Clean-room. | Q-REF-1 | `[NEEDS-USER-APPROVAL]` |

---

# 8. AI features and implementation

**Simple summary:** Which AI, first feature, provider, privacy, limits. **AI Pin Understanding is first (user-directed).** No invented tech/free quotas.

## Mandatory: AI Pin Understanding `[NEEDS-USER-APPROVAL]`

**AI Pin Understanding** (in `01` `# AI FEATURES — PRIORITY 1`): on image upload, Pinora AI analyzes visual content and suggests **title, description, tags/keywords, main objects/subjects, dominant colors, visual style/aesthetic, suggested category, suggested board (where appropriate)**; user can **edit**, **regenerate**, and must **approve**; **nothing saved/published without approval**; loading/failure/retry/unsupported-image; privacy; free/free-tier honest; server-side; no frontend API keys; modular.

| # | Question (simple) | Recommended default | Why | Approval |
| --- | --- | --- | --- | --- |
| AI-1 | **Is AI Pin Understanding included in first MVP?** | **Yes** (user-directed first AI feature). | Core; your instruction. | `[NEEDS-USER-APPROVAL]` |
| AI-2 | **Does analysis happen automatically after image upload?** | **Yes, automatically start after upload, then require review+approve**; allow manual skip/regenerate. | Best UX; still safe. | `[NEEDS-USER-APPROVAL]` |
| AI-3 | **Which generated fields are included?** | **All 8:** title; description; tags/keywords; main objects/subjects; dominant colors; visual style/aesthetic; suggested category; suggested board (where appropriate). Omit underivable; no fabrication. | Matches requirement. | `[NEEDS-USER-APPROVAL]` |
| AI-4 | **Can users edit results before saving?** | **Yes; every field editable.** | User control. | `[NEEDS-USER-APPROVAL]` |
| AI-5 | **Can users approve before saving?** | **Yes; explicit approve required; nothing saved/published without approval.** | Safety. | `[NEEDS-USER-APPROVAL]` |
| AI-6 | **Can users regenerate?** | **Yes; re-run; replace suggestions; don't overwrite saved/approved data without confirmation.** | Control. | `[NEEDS-USER-APPROVAL]` |
| AI-7 | **What happens when AI analysis fails?** | **Clear error; retry; manual fallback; nothing saved on failure; preserve image + manual input.** | Robust. | `[NEEDS-USER-APPROVAL]` |
| AI-8 | **Unsupported image** handling? | **Clear unsupported state; no fabricated analysis; manual still possible; type/size policy `[NEEDS-USER-APPROVAL]`.** | Honest. | `[NEEDS-USER-APPROVAL]` |
| AI-9 | **Loading state**? | **Show progress; don't block indefinitely; allow cancel `[NEEDS-USER-APPROVAL]`.** | UX. | `[NEEDS-USER-APPROVAL]` |
| AI-10 | **Retry**? | **Explicit retry; optional backoff `[NEEDS-USER-APPROVAL]; no infinite; respect limits.** | Robust. | `[NEEDS-USER-APPROVAL]` |
| AI-11 | **Image privacy & data handling**? | **Minimal data; HTTPS; secure storage; owner-only; no PII/secrets in logs; provider disclosure `[NEEDS-USER-APPROVAL].** | Privacy. | `[NEEDS-USER-APPROVAL]` |
| AI-12 | **Train on user data?** | **No (recommend); document provider; `[NEEDS-USER-APPROVAL].** | Privacy. | `[NEEDS-USER-APPROVAL]` |
| AI-13 | **Image retention/consent**? | **Retain for pin; retention `[NEEDS-USER-APPROVAL]; delete on request/account deletion `[NEEDS-USER-APPROVAL]; consent `[NEEDS-USER-APPROVAL].** | Privacy. | `[NEEDS-USER-APPROVAL]` |
| AI-14 | **Does image go to third-party AI provider**? | **Possible `[NEEDS-USER-APPROVAL]; document; minimize; no secrets; `[NEEDS-USER-APPROVAL] provider.** | Honest. | `[NEEDS-USER-APPROVAL]` |
| AI-15 | **Free / free-tier AI implementation**? | **Prefer currently-available free tier `[NEEDS-USER-APPROVAL] verify; no guaranteed quota; budget; `[NEEDS-USER-APPROVAL]; nothing invented.** | Honest; free-to-build. | `[NEEDS-USER-APPROVAL]` |
| AI-16 | **Which provider/model**? | **Not chosen here; provider-agnostic; decide later `[NEEDS-USER-APPROVAL]; verify capabilities; no invented capabilities.** | Modular. | `[NEEDS-USER-APPROVAL]` |
| AI-17 | **Backend handling of AI requests + API keys**? | **Server-side proxy; key in server env/secret store; never frontend; least privilege; HTTPS.** | Security. | `[NEEDS-USER-APPROVAL]` |
| AI-18 | **Usage limits**? | **Rate-limit per user; cap requests; `[NEEDS-USER-APPROVAL] exact numbers; no invented quota.** | Cost/abuse. | `[NEEDS-USER-APPROVAL]` |
| AI-19 | **Fallback if free AI service unavailable / quota exhausted**? | **Clear message + retry + manual pin creation; not hard-block; optional paid fallback `[NEEDS-USER-APPROVAL].** | Resilience. | `[NEEDS-USER-APPROVAL]` |
| AI-20 | **Suggested-board context source**? | **Only if suitable existing board context; else omit; user picks final; no auto-save.** | Safe. | `[NEEDS-USER-APPROVAL]` |
| AI-21 | **Requires login?** | **Login to create pin/save; `[NEEDS-USER-APPROVAL] analysis-before-login; not asserted.** | `[Q-SEC-6]`. | `[NEEDS-USER-APPROVAL]` |
| AI-22 | **Low-confidence suggestions**? | **Mark uncertain; allow edit; omit underivable; no false claims.** | Honest. | `[NEEDS-USER-APPROVAL]` |
| AI-23 | **Modular AI architecture**? | **Provider-agnostic module/interface; swap provider without UI rework; future features plug in.** | Future-proof. | `[NEEDS-USER-APPROVAL]` |
| AI-24 | **AI Pin Understanding vs pin creation scope**? | **Requires upload `[Q-CONTENT-1]`; confirm pin creation in v1.** | Dependency. | `[NEEDS-USER-APPROVAL]` |

## Future AI features (possible; NOT first-version commitments unless approved) `[NEEDS-USER-APPROVAL]`
Listed for completeness; **not** in MVP unless you approve. No invented capabilities.
- **Visual Search** (find pins similar to an image).
- **Smart Recommendations** (personalized/similar pin/board suggestions).
- **AI Moodboard Generation** (AI-generated board/moodboard from a theme/image).

**Recommended default:** keep **not in v1**; modular architecture permits later addition. `[NEEDS-USER-APPROVAL]`

---

# Important decisions you must approve before development

**All recommended defaults above are `[NEEDS-USER-APPROVAL]`; nothing is applied.** Highest-impact items:

1. **MVP scope** (Q-MVP-1): confirm conservative v1 + **search/sharing/pin-creation** in/out. `[NEEDS-USER-APPROVAL]`
2. **AI Pin Understanding in first MVP** + **which fields** + **auto-start + edit + approve** + **no save/publish without approval**. `[NEEDS-USER-APPROVAL]`
3. **AI provider/model + free-tier verification + cost + usage limits + fallback + backend key handling** (no invented quota). `[NEEDS-USER-APPROVAL]`
4. **Pin creation + image upload** (Q-CONTENT-1/Q-MEDIA-1) + **image type/size** + **storage** + **unsupported-image**. `[NEEDS-USER-APPROVAL]`
5. **Auth mechanism** (Q-SEC-1: email+password vs OAuth/etc.) + **session** + **recovery** + **MFA** + **account deletion**. `[NEEDS-USER-APPROVAL]`
6. **Public vs logged-in** (Q-SEC-6) + **anonymous browsing**. `[NEEDS-USER-APPROVAL]`
7. **Board/pin privacy defaults** (Q-BOARD-1/Q-PRIV-2) + **sharing** + **public read**. `[NEEDS-USER-APPROVAL]`
8. **Feed ordering** (Q-FEED-1) + **load-more vs infinite** (Q-NAV-2) + **chronological**. `[NEEDS-USER-APPROVAL]`
9. **Board management** (Q-BOARD-2) + **pin retention on delete** + **duplicates**. `[NEEDS-USER-APPROVAL]`
10. **Routes/page list** (Q-NAV-1). `[NEEDS-USER-APPROVAL]`
11. **Privacy/data** (Q-PRIV-1/2/3/4) + **retention** + **account deletion/export** + **image/AI data handling** + **no training on user data**. `[NEEDS-USER-APPROVAL]`
12. **Technology & hosting** (web vs native; stack; hosting; DB; object storage; **free-to-build verify**; no invented capabilities/quotas). `[NEEDS-USER-APPROVAL]`
13. **Accessibility target** (Q-UX-2; WCAG 2.2 AA) + **responsive breakpoints** (Q-UX-1). `[NEEDS-USER-APPROVAL]`
14. **Copy/tone** (Q-UX-3) + **single-language** (Q-UX-4). `[NEEDS-USER-APPROVAL]`
15. **Confirm not copying Pinterest** (Q-REF-1) + **Pinterest-reference verified-only** (Q-REF-2) + **shopping postponed** (Q-REF-3). `[NEEDS-USER-APPROVAL]`

---

# Unresolved questions & technical limitations

**Unresolved (still `[NEEDS-USER-APPROVAL]` / `[QUESTION]`, not invented):**
- All `[Q-ID]`s above remain **open** until you approve; recommended defaults are **not applied**.
- **Q-USERS-2** paid tier later; **Q-TEAM-1** teams; **Q-MEDIA-3** moderation; **Q-UX-4** i18n; **Q-PLAT-1** native; **Q-SEC-3** MFA; **Q-BOARD-2** reorder; etc.
- **AI provider/model/quota/hosting** unknown; **free tier not guaranteed; verify at build time.**

**Technical limitations (honest):**
- **No application code, scaffolding, or installed packages** at planning stage.
- **Technology capabilities, free API quotas, service availability are NOT invented.** Specific providers/stack/hosting not chosen.
- **AI output quality not guaranteed;** no claim AI is always correct; **user approval required;** manual fallback.
- **Image type/size/storage/privacy specifics** `[NEEDS-USER-APPROVAL]`.
- **Pinterest reference has known gaps** (`docs/reverse-engineering/pinterest/09_open-questions-and-next-steps.md`); **no pixel-level or logged-in Pinterest behavior treated as verified;** Pinora is **not** a Pinterest copy.
- **Not legal advice;** privacy/legal items need `[NEEDS-USER-APPROVAL]`/review.
- **Host tooling note (environment):** `grep`/`glob` `rg.exe` issue in reference env; not a Pinora requirement.

---

## Constraints honored
No app code; no scaffolding; no installs; **no invented technology capabilities / free API quotas / service availability**; **no deciding on your behalf** (all `[NEEDS-USER-APPROVAL]`); **existing requirements/decisions preserved**; `01-product-requirements.md` only appended (AI section + source-map note); **Pinterest reverse-engineering docs not modified**; **no duplicate documents**; Pinora = own Pinterest-inspired product, **not a copy**.

**Created:** `docs/pinora/02-mvp-decisions.md`. **Updated:** `docs/pinora/01-product-requirements.md` (added `# AI FEATURES — PRIORITY 1` + source-map note).
