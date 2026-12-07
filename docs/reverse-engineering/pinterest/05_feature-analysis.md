# Feature Analysis

Feature inventory for the public, logged-out Pinterest web interface. **Only features supported by existing evidence are listed; nothing is invented.** Because pixels cannot be viewed here, feature presence is `[INFERRED]` from captured pages/state names + Phase-0 records unless `[OBSERVED]`, and feature specifics are `[NOT-ACCESSIBLE]`.

> **Verification limit.** No DOM, no interaction log, no proprietary source, no network capture retained; pixels not re-viewed. Feature *behavior* cannot be asserted. See `evidence/INDEX.md`, `02_interface-and-layout.md`, `07_login-gated-and-inaccessible.md`.

**Labels (exact):** `[OBSERVED]` `[INFERRED]` `[LOGIN-REQUIRED]` `[NOT-ACCESSIBLE]`. Screenshot shorthand `NN` = `evidence/screenshots/NN_*.png`; `01` as document = `01_workflow-and-tooling.md`.

## 1. Feature inventory (evidence-scoped)

| Feature area | Evidence | Status | Notes |
| --- | --- | --- | --- |
| Public landing page | `01_landing_default_desktop.png`,`04_landing_default_tablet.png`,`06_landing_default_mobile.png` `[OBSERVED]` artifacts | `[INFERRED]` feature; page `[OBSERVED]` name | content specifics `[NOT-ACCESSIBLE]` here |
| Scrolling / infinite-scroll-like continuation | scrolled variants `02_landing_scrolled-mid_desktop.png`,`05_landing_scrolled_tablet.png`,`07_landing_scrolled_mobile.png`,`13_board_scrolled_desktop.png` `[OBSERVED]` filenames | `[INFERRED]` | whether content loads dynamically vs static `[NOT-ACCESSIBLE]`; no event log |
| Explore / discovery page | `08_explore_default_desktop.png`,`09_explore_scrolled-gate_desktop.png` `[OBSERVED]` artifacts | `[INFERRED]` | `09` byte-identical `[OBSERVED]`; gate `[LOGIN-REQUIRED]` / `[INFERRED]`; route `[NOT-ACCESSIBLE]` |
| Board page | `12_board_default_desktop.png`,`13_board_scrolled_desktop.png` `[OBSERVED]` artifacts | `[INFERRED]` | board semantics `[NOT-ACCESSIBLE]`; route `[NOT-ACCESSIBLE]` |
| Profile page | `14_profile_default_desktop.png`,`15_profile_scrolled_desktop.png` `[OBSERVED]` artifacts | `[INFERRED]` | `15` byte-identical `[OBSERVED]`; profile semantics `[NOT-ACCESSIBLE]` |
| Shopping page | `16_shopping_default_desktop.png` `[OBSERVED]` artifact | `[INFERRED]` | no checkout; pricing/purchase `[NOT-ACCESSIBLE]`; login-for-purchase `[LOGIN-REQUIRED]` / unknown |
| Login page | `17_login-page_default_desktop.png` `[OBSERVED]` artifact | `[INFERRED]` | specifics `[NOT-ACCESSIBLE]` here; `[LOGIN-REQUIRED]` beyond |
| Login modal | `18_login-modal_default_desktop.png` `[OBSERVED]` artifact | `[INFERRED]` | overlay; specifics `[NOT-ACCESSIBLE]` here; `[LOGIN-REQUIRED]` beyond |
| Signup (landing footer) | `03_landing_footer-signup_desktop.png` name `[OBSERVED]` + `01` §2 `[OBSERVED]` | `[INFERRED]` | no separate signup screenshot; `[LOGIN-REQUIRED]` beyond; not verified |
| Search | `01` §2 `[OBSERVED]` per `01`; **no results screenshot** `[OBSERVED]` | `[NOT-ACCESSIBLE]` | not asserted; not invented |
| Responsive layouts | desktop+tablet+mobile landing `[OBSERVED]` filenames + `01` `[OBSERVED]` | `[INFERRED]` | reflow specifics `[NOT-ACCESSIBLE]` here |

## 2. Per-page feature notes (evidence-scoped)

### Landing
- Evidence: `01_landing_default_desktop.png`,`02_landing_scrolled-mid_desktop.png`,`03_landing_footer-signup_desktop.png`,`04_landing_default_tablet.png`,`05_landing_scrolled_tablet.png`,`06_landing_default_mobile.png`,`07_landing_scrolled_mobile.png`. Features inferable: default + scrolled + footer-signup states; responsive across 3 viewports `[OBSERVED]` names + `01`. Content specifics `[NOT-ACCESSIBLE]` here. Footer-signup implies a signup entry `[INFERRED]`; `[LOGIN-REQUIRED]` beyond.

### Explore
- Evidence: `08_explore_default_desktop.png`,`09_explore_scrolled-gate_desktop.png`. Default + named `scrolled-gate`. `09`≡`08` byte-identical `[OBSERVED]`. Discovery content `[INFERRED]`; gate `[LOGIN-REQUIRED]` / `[INFERRED]`; route `[NOT-ACCESSIBLE]`.

### Board
- Evidence: `12_board_default_desktop.png`,`13_board_scrolled_desktop.png`. Default + scrolled `[OBSERVED]` names; scrolled bytes differ `[OBSERVED]`. Board specifics `[NOT-ACCESSIBLE]`.

### Profile
- Evidence: `14_profile_default_desktop.png`,`15_profile_scrolled_desktop.png`. Default + scrolled-name `[OBSERVED]` names; `15`≡`14` `[OBSERVED]`. Profile specifics `[NOT-ACCESSIBLE]`.

### Shopping
- Evidence: `16_shopping_default_desktop.png`. Default only `[OBSERVED]` name. No purchase flow `[NOT-ACCESSIBLE]`.

### Login
- Evidence: `17_login-page_default_desktop.png`,`18_login-modal_default_desktop.png`,`03_landing_footer-signup_desktop.png`,`01`. Login page + login modal + signup-footer + "login prompts" `[OBSERVED]` names + `01`. Auth flow `[LOGIN-REQUIRED]`; not performed.

## 3. What is NOT claimed (honest scope)

- No specific buttons, controls, menus, icons, fields, or copy are asserted as `[OBSERVED]` (pixels unviewed).
- No invented features (e.g., no claim of specific pin/board/profile/shopping actions beyond page presence).
- No claim of dynamic data-loading, infinite scroll, real-time updates, personalization, ads, or recommendations — not verifiable from existing evidence. `[NOT-ACCESSIBLE]`
- No proprietary-source or network-derived feature facts. `[NOT-ACCESSIBLE]`; no source extracted.
- Logged-in-only features `[LOGIN-REQUIRED]`.

See `07_login-gated-and-inaccessible.md`, `09_open-questions-and-next-steps.md`.
