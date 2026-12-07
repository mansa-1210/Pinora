# Login-Gated & Inaccessible

Inventory of what is **login-gated** (`[LOGIN-REQUIRED]`) vs **not accessible** (`[NOT-ACCESSIBLE]`) on the public Pinterest web interface, **strictly from existing evidence**. Nothing is invented; no login bypass; no logged-in access.

> **Verification limit.** Pixels cannot be viewed; no logged-in session exists; no DOM/network retained. Login evidence is limited to two login-state screenshots + a landing footer-signup state + Phase-0 notes. Specifics are `[INFERRED]`/`[NOT-ACCESSIBLE]`, not `[OBSERVED]`. See `evidence/INDEX.md`.

**Labels (exact):** `[OBSERVED]` `[INFERRED]` `[LOGIN-REQUIRED]` `[NOT-ACCESSIBLE]`. Screenshot shorthand `NN` = `evidence/screenshots/NN_*.png`; `01` as document = `01_workflow-and-tooling.md`.

## 1. What `[LOGIN-REQUIRED]` means here
Area/interaction exists only behind Pinterest authentication, or its evidence would require logged-in access; **not verified; no bypass performed; no credentials used.**

## 2. `[LOGIN-REQUIRED]` items (evidence + inference)

| Item | Evidence | Confidence | Notes |
| --- | --- | --- | --- |
| Login page | `17_login-page_default_desktop.png` `[OBSERVED]` artifact | page `[INFERRED]` name; specifics `[NOT-ACCESSIBLE]` here | anything past login `[LOGIN-REQUIRED]` |
| Login modal | `18_login-modal_default_desktop.png` `[OBSERVED]` artifact | modal `[INFERRED]` name; specifics `[NOT-ACCESSIBLE]` here | overlay; anything past it `[LOGIN-REQUIRED]` |
| Signup (landing footer) | `03_landing_footer-signup_desktop.png` name + `01` §2 `[OBSERVED]` | `[INFERRED]` | no separate signup screenshot; `[LOGIN-REQUIRED]` beyond |
| Login prompts | `01` §2 "click ... login prompts" + `[LOGIN-REQUIRED]` fallback `[OBSERVED]` per `01` | `[INFERRED]` | exact prompts `[NOT-ACCESSIBLE]` here |
| Explore "scrolled-gate" | `09_explore_scrolled-gate_desktop.png` name `[OBSERVED]`; byte-identical to `08_explore_default_desktop.png` `[OBSERVED]` | gate `[INFERRED]` at most; **not** `[OBSERVED]` | name suggests gate; pixels byte-identical to `08`; `[LOGIN-REQUIRED]` if gate requires auth (unverified) |
| Authenticated continuation after login | not captured | `[LOGIN-REQUIRED]` | no logged-in access; not verified |
| Shopping checkout / purchase | `16_shopping_default_desktop.png` default only `[OBSERVED]` name; no checkout evidence `[OBSERVED]` | purchase `[NOT-ACCESSIBLE]`; login-for-purchase `[LOGIN-REQUIRED]` / unknown | no checkout screenshot; not claimed |
| Any logged-in-only feature/route/page | none captured | `[LOGIN-REQUIRED]` | not invented |

## 3. `[NOT-ACCESSIBLE]` items (not captured / not verifiable)

- **Pixel-level verification** of any screenshot in this environment (no image input). `[NOT-ACCESSIBLE]`
- **Route strings** for explore/board/profile/shopping/login (only landing `https://www.pinterest.com/` verifiable per `01`). `[NOT-ACCESSIBLE]`
- **DOM / accessibility tree / link targets / network / API** facts (none retained). `[NOT-ACCESSIBLE]`
- **Search-results** page (no screenshot; only `01` §2 mention). `[NOT-ACCESSIBLE]`
- **Semantics of `scrolled-gate`** (`09` name; bytes == `08`). `[OBSERVED]` gap.
- **Semantics of scrolled profile** (`15` name; bytes == `14`). `[OBSERVED]` gap.
- **Screenshots `10`/`11`** (numbering gap; files absent). `[OBSERVED]`
- **Pinterest internals** (framework/APIs/auth/rendering; no source/network). `[NOT-ACCESSIBLE]`
- **Everything behind authentication.** `[LOGIN-REQUIRED]`

## 4. Compliance (this run)

- No credentialed login; **no access to logged-in Pinterest pages**; no `[LOGIN-REQUIRED]` area inspected.
- **No bypassing authentication;** no CAPTCHA solving; no proprietary source extraction; no paid tools.
- No new capture; existing logged-out evidence reused.
- No project files modified.

See `03_sitemap-and-navigation.md`, `09_open-questions-and-next-steps.md`.
