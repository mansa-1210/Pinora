# Sitemap & Navigation

Observed sitemap and navigation structure of the public, logged-out Pinterest web interface, **strictly limited to existing evidence**. **No routes are invented.**

> **Verification limit (this environment).** Pixels cannot be viewed; no DOM/network capture is retained; only screenshot filenames + `01_workflow-and-tooling.md` + filesystem facts are available. Routes are `[INFERRED]` where indicated; unobserved routes are `[NOT-ACCESSIBLE]`, not listed as real. No logged-in routes are accessed. See `evidence/INDEX.md`.

**Labels (exact):** `[OBSERVED]` `[INFERRED]` `[LOGIN-REQUIRED]` `[NOT-ACCESSIBLE]`. Screenshot shorthand `NN` = `evidence/screenshots/NN_*.png`; `01` as document = `01_workflow-and-tooling.md`.

## 1. Entry point (only URL verifiable in repo)

- `https://www.pinterest.com/` — public logged-out start URL used by the documented workflow. `[OBSERVED]` per `01_workflow-and-tooling.md` §2 `start_url`; not independently re-fetched here.
- The actual in-app `href`s, redirects, and full route table are **not** captured in `evidence/`. `[OBSERVED]` no DOM/network retained → `[NOT-ACCESSIBLE]`.

## 2. Observed pages / states (evidence-backed)

Only entities evidenced by the 16 screenshots. **Page names are inferred from filenames**, not verified pixels or URLs.

| Evidence | Page | State | Route string | Confidence |
| --- | --- | --- | --- | --- |
| `01_landing_default_desktop.png`,`02_landing_scrolled-mid_desktop.png`,`03_landing_footer-signup_desktop.png`,`04_landing_default_tablet.png`,`05_landing_scrolled_tablet.png`,`06_landing_default_mobile.png`,`07_landing_scrolled_mobile.png` | Landing | default / scrolled / scrolled-mid / footer-signup; desktop+tablet+mobile | `https://www.pinterest.com/` for landing `[OBSERVED]` per `01`; others not separately observed | page `[INFERRED]` from name; route `[NOT-ACCESSIBLE]` except landing |
| `08_explore_default_desktop.png`,`09_explore_scrolled-gate_desktop.png` | Explore | default; "scrolled-gate" name (byte-identical `09`≡`08` `[OBSERVED]`) | `[NOT-ACCESSIBLE]` not observed in evidence | `[INFERRED]` from name |
| `12_board_default_desktop.png`,`13_board_scrolled_desktop.png` | Board | default / scrolled | `[NOT-ACCESSIBLE]` | `[INFERRED]` from name |
| `14_profile_default_desktop.png`,`15_profile_scrolled_desktop.png` | Profile | default / scrolled name (byte-identical `15`≡`14` `[OBSERVED]`) | `[NOT-ACCESSIBLE]` | `[INFERRED]` from name |
| `16_shopping_default_desktop.png` | Shopping | default | `[NOT-ACCESSIBLE]` | `[INFERRED]` from name |
| `17_login-page_default_desktop.png` | Login page | default | `[NOT-ACCESSIBLE]` route string; `[LOGIN-REQUIRED]` area | `[INFERRED]` from name |
| `18_login-modal_default_desktop.png` | Login modal | default overlay | `[NOT-ACCESSIBLE]`; `[LOGIN-REQUIRED]` area | `[INFERRED]` from name |

## 3. Navigation structure — what is verifiable

- **Multi-page navigation** across distinct pages (landing → explore → board → profile → shopping → login) is implied by **separate per-page captures**. `[INFERRED]` from distinct screenshots. Exact link targets/`href`s are `[NOT-ACCESSIBLE]` (no DOM retained; pixels unviewed).
- `01_workflow-and-tooling.md` §2 records intended human-paced actions in the selected workflow: *"navigate, wait for settle, scroll, type search queries, click public links/pins/boards/profiles/login prompts"* and a fallback to `[LOGIN-REQUIRED]` / `[NOT-ACCESSIBLE]`. `[OBSERVED]` per `01`. This documents intended capture actions, **not** proof of every link existing. → claims of specific links are `[NOT-ACCESSIBLE]`.
- **Scrolling** is a navigation/state mechanism evidenced by scrolled variants. `[OBSERVED]` filenames. Effect on content `[NOT-ACCESSIBLE]` here; note `09`/`15` byte-identity `[OBSERVED]`.
- **Login entry points:** a **login page** (`17_login-page_default_desktop.png`) and a **login modal** (`18_login-modal_default_desktop.png`) are captured; landing has a **footer-signup** state (`03_landing_footer-signup_desktop.png`) and `01` records clicking "login prompts." `[OBSERVED]` filenames + `01`. Specifics `[NOT-ACCESSIBLE]` here; `[LOGIN-REQUIRED]`.
- **Search:** `01` §2 lists *"type search queries"* as a possible capture action, but **no search-results screenshot** exists in `evidence/`. `[OBSERVED]`. Search route/results `[NOT-ACCESSIBLE]`; not invented.

## 4. Login-gated boundaries in navigation

- Anything requiring authentication to reach/navigate is `[LOGIN-REQUIRED]`; **not captured, not bypassed.** See `07_login-gated-and-inaccessible.md`.
- The explore `scrolled-gate` **name** suggests a gate, but pixels are byte-identical to `08`. `[OBSERVED]` gap. A login gate at that state is `[INFERRED]` at most; not `[OBSERVED]`. See `09_explore_scrolled-gate_desktop.png`.

## 5. What cannot be verified (honest limits)

- Full sitemap / route list. `[NOT-ACCESSIBLE]`
- Link targets (`href`s), menus, breadcrumbs, route params, redirects. `[NOT-ACCESSIBLE]`
- Search-results route/state. `[NOT-ACCESSIBLE]`
- Any logged-in route. `[LOGIN-REQUIRED]`
- Exact semantics of `scrolled-gate`. `[OBSERVED]` gap; `[NOT-ACCESSIBLE]` pixels.

See `02_interface-and-layout.md`, `07_login-gated-and-inaccessible.md`, `09_open-questions-and-next-steps.md`.
