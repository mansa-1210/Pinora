# User Workflows

End-to-end user workflows on the public, logged-out Pinterest web interface. **Only workflows supported by existing evidence are listed; none are invented.** Because pixels cannot be viewed in this environment, workflow steps are `[INFERRED]` from captured states + Phase-0 records, not `[OBSERVED]` interactions.

> **Verification limit.** No click/interaction video, no DOM diff, no event log retained. `01_workflow-and-tooling.md` records the *study* workflow (how evidence was gathered), which is **separate** from **end-user** Pinterest workflows. Distinguish the two below. See `evidence/INDEX.md`.

**Labels (exact):** `[OBSERVED]` `[INFERRED]` `[LOGIN-REQUIRED]` `[NOT-ACCESSIBLE]`. Screenshot shorthand `NN` = `evidence/screenshots/NN_*.png`; `01` as document = `01_workflow-and-tooling.md`.

## 1. Study/evidence workflow (how this documentation was produced) — NOT an end-user workflow

Recorded in `01_workflow-and-tooling.md` §2 (Phase 0; not re-run here). `[OBSERVED]` per `01`.

1. Launch isolated logged-out Chromium; empty storage; deterministic viewport.
2. Human-paced bounded actions (navigate, settle, scroll, type search, click public links/pins/boards/profiles/login prompts).
3. Capture screenshots + a11y/DOM/network metadata; retain in the REA session; export PNGs to `evidence/screenshots/`; index findings in `evidence/INDEX.md`. (Per `01` §2; in this project only PNGs + index are persisted in `evidence/`.)
4. Blocked steps recorded `[NOT-ACCESSIBLE]` / `[LOGIN-REQUIRED]`; **no bypass**.
In **this** run, no new capture occurred; existing evidence reused. `[OBSERVED]`

## 2. End-user workflows (evidence-backed; logged-out)

Each workflow's steps are inferred from captured page/state names; **interaction details are not independently verified** (no pixel view; no event log). Marked accordingly.

### W1 — Reach the public landing page
- **Goal:** view public Pinterest home.
- **Evidence:** `01_workflow-and-tooling.md` §2 start_url `https://www.pinterest.com/` `[OBSERVED]` per `01`; `01_landing_default_desktop.png`, `04_landing_default_tablet.png`, `06_landing_default_mobile.png` `[OBSERVED]` artifacts.
- **Steps:** navigate to `https://www.pinterest.com/` → view landing. `[INFERRED]`
- **States captured:** default + scrolled + footer-signup; across desktop/tablet/mobile. `[OBSERVED]` filenames.

### W2 — Scroll / browse landing content
- **Evidence:** `02_landing_scrolled-mid_desktop.png`, `05_landing_scrolled_tablet.png`, `07_landing_scrolled_mobile.png`, `03_landing_footer-signup_desktop.png`.
- **Steps:** scroll → mid content → footer/signup. `[INFERRED]` from state names.
- **Caveat:** scrolled variants captured; exact content change `[NOT-ACCESSIBLE]` here. Landing scroll content `[INFERRED]`.

### W3 — Explore public content
- **Evidence:** `08_explore_default_desktop.png`, `09_explore_scrolled-gate_desktop.png`.
- **Steps:** open Explore → view default → scroll. `[INFERRED]` from names.
- **Caveat:** `09` name says `scrolled-gate` but is **byte-identical to `08`** `[OBSERVED]`; no verified gate or scroll change. Any login gate at that step `[LOGIN-REQUIRED]` / `[INFERRED]`, not `[OBSERVED]`.

### W4 — Browse a board
- **Evidence:** `12_board_default_desktop.png`, `13_board_scrolled_desktop.png`.
- **Steps:** open a board → view default → scroll. `[INFERRED]` from names.
- **Caveat:** board content/route not verified; scrolled bytes differ from `12` `[OBSERVED]`; visual specifics `[NOT-ACCESSIBLE]` here. Reaching a board requires knowing a public board; no board link target verified.

### W5 — View a profile
- **Evidence:** `14_profile_default_desktop.png`, `15_profile_scrolled_desktop.png`.
- **Steps:** open a profile → view default → scroll. `[INFERRED]` from names.
- **Caveat:** `15` byte-identical to `14` `[OBSERVED]`; no verified scroll change. Profile route/identity not verified.

### W6 — Shopping / product discovery (logged-out surface)
- **Evidence:** `16_shopping_default_desktop.png`.
- **Steps:** reach a shopping page → view default. `[INFERRED]` from name.
- **Caveat:** only default captured; **no checkout/purchase** evidence; pricing/purchase `[NOT-ACCESSIBLE]`. Whether purchase requires login `[LOGIN-REQUIRED]` / unknown. No claim of shopping features beyond the artifact.

### W7 — Log in / sign up
- **Evidence:** `17_login-page_default_desktop.png`, `18_login-modal_default_desktop.png`, `03_landing_footer-signup_desktop.png`, `01_workflow-and-tooling.md` §2 ("click ... login prompts"; `[LOGIN-REQUIRED]` fallback).
- **Steps:** reach login page **or** open login modal from a prompt → (authenticate). `[INFERRED]`; `[LOGIN-REQUIRED]`.
- **Caveat:** authentication itself is **not performed**; logged-in continuation `[LOGIN-REQUIRED]`. Specifics `[NOT-ACCESSIBLE]` here. No credentials used; no bypass.

### W8 — Search
- **Evidence:** `01_workflow-and-tooling.md` §2 lists *"type search queries"* as a capture action; **no search-results screenshot** in `evidence/`. `[OBSERVED]` `01` + directory.
- **Status:** search route/results `[NOT-ACCESSIBLE]`; **not** asserted. Not invented.

## 3. Cross-cutting notes

- **Logged-out scope:** all end-user workflows above are logged-out; anything beyond is `[LOGIN-REQUIRED]`.
- **No invented interactions:** clicks/gestures not captured are not claimed.
- **Evidence references:** filenames preserved; see `evidence/INDEX.md`.
- **Duplicates affect W3/W5:** `08`≡`09`, `14`≡`15` `[OBSERVED]`; see `09_open-questions-and-next-steps.md`.

See `02_interface-and-layout.md`, `03_sitemap-and-navigation.md`, `07_login-gated-and-inaccessible.md`.
