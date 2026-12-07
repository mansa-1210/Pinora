# Interface & Layout

Public, logged-out Pinterest web interface — observed interface structure and responsive layout, grounded in the existing evidence base. **No application code; documentation only.**

> **Verification limit (this environment).** This model cannot view images and no image-OCR REA tool exists. The referenced screenshots were verified as readable PNGs + hashed, but **pixel content was not independently re-viewed here**. Interface-element details are `[INFERRED]` from screenshot filenames + Phase-0 conventions, or `[NOT-ACCESSIBLE]`; **nothing visual is marked `[OBSERVED]` unless it is a verifiable file fact**. A human should re-open the PNGs to confirm visual specifics. See `evidence/INDEX.md`.

**Labels (exact):** `[OBSERVED]` `[INFERRED]` `[LOGIN-REQUIRED]` `[NOT-ACCESSIBLE]`. Qualifiers appear outside brackets. Screenshot shorthand `NN` = `evidence/screenshots/NN_*.png`; `01` as document = `01_workflow-and-tooling.md`.

## 1. Evidence basis

- Phase-0 workflow + viewport convention (desktop `1440x900`, tablet `768x1024`, mobile `390x844`): `01_workflow-and-tooling.md` §2. `[OBSERVED]` per `01`.
- 16 logged-out screenshots in `evidence/screenshots/`. `[OBSERVED]` See `evidence/INDEX.md`.
- **No DOM/accessibility-tree snapshot, no computed-style/layout measurement, no pixel measurement** retained in `evidence/`. `[OBSERVED]` directory listing. Therefore layout structure below is inference from capture intent, not measured geometry.

## 2. Pages represented in evidence (screenshot → page/state)

Only pages evidenced by the 16 screenshots are listed. **No unobserved pages are invented.** Page/state per filename + `01`; pixels unverified.

| Screenshot | Page | State | Viewport | Visual verification |
| --- | --- | --- | --- | --- |
| `01_landing_default_desktop.png` | Landing `[INFERRED]` | default `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here |
| `02_landing_scrolled-mid_desktop.png` | Landing `[INFERRED]` | scrolled mid `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here |
| `03_landing_footer-signup_desktop.png` | Landing `[INFERRED]` | footer / signup `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here |
| `04_landing_default_tablet.png` | Landing `[INFERRED]` | default `[INFERRED]` | tablet | `[NOT-ACCESSIBLE]` here |
| `05_landing_scrolled_tablet.png` | Landing `[INFERRED]` | scrolled `[INFERRED]` | tablet | `[NOT-ACCESSIBLE]` here |
| `06_landing_default_mobile.png` | Landing `[INFERRED]` | default `[INFERRED]` | mobile | `[NOT-ACCESSIBLE]` here |
| `07_landing_scrolled_mobile.png` | Landing `[INFERRED]` | scrolled `[INFERRED]` | mobile | `[NOT-ACCESSIBLE]` here |
| `08_explore_default_desktop.png` | Explore `[INFERRED]` | default `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here |
| `09_explore_scrolled-gate_desktop.png` | Explore `[INFERRED]` | "scrolled-gate" per name `[INFERRED]`; byte-identical to `08` `[OBSERVED]` | desktop | gate not substantiated by bytes |
| `12_board_default_desktop.png` | Board `[INFERRED]` | default `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here |
| `13_board_scrolled_desktop.png` | Board `[INFERRED]` | scrolled `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here |
| `14_profile_default_desktop.png` | Profile `[INFERRED]` | default `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here |
| `15_profile_scrolled_desktop.png` | Profile `[INFERRED]` | scrolled per name `[INFERRED]`; byte-identical to `14` `[OBSERVED]` | desktop | scrolled not substantiated by bytes |
| `16_shopping_default_desktop.png` | Shopping `[INFERRED]` | default `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here |
| `17_login-page_default_desktop.png` | Login page `[INFERRED]` | default `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here; `[LOGIN-REQUIRED]` beyond screen |
| `18_login-modal_default_desktop.png` | Login modal `[INFERRED]` | default `[INFERRED]` | desktop | `[NOT-ACCESSIBLE]` here; `[LOGIN-REQUIRED]` beyond screen |

## 3. Global interface structure (honest scope)

Because pixels cannot be viewed here, exact placement of specific chrome elements cannot be asserted as `[OBSERVED]`. What can be said:

- **Page-based web app** served from `https://www.pinterest.com/` `[OBSERVED]` per `01`; screenshots are per-page captures, not a single-page-flow video. `[OBSERVED]`
- **Landing** has both a **default** and a **scrolled** state captured at all three viewports (`01_landing_default_desktop.png`, `02_landing_scrolled-mid_desktop.png`, `03_landing_footer-signup_desktop.png`, `04_landing_default_tablet.png`, `05_landing_scrolled_tablet.png`, `06_landing_default_mobile.png`, `07_landing_scrolled_mobile.png`), plus a **footer/signup** state at desktop (`03_landing_footer-signup_desktop.png`). `[OBSERVED]` filenames. Whether identical layout persists while scrolled is `[NOT-ACCESSIBLE]` here.
- **Explore** has a **default** state (`08_explore_default_desktop.png`); a `scrolled-gate` state is *named* (`09_explore_scrolled-gate_desktop.png`) but is **byte-identical to `08`** `[OBSERVED]`, so no verified gate/layout change in that capture. `01` documents intended `scrolled-gate` capture intent; pixels unverified.
- **Board** has **default + scrolled** desktop states (`12_board_default_desktop.png`,`13_board_scrolled_desktop.png`); scrolled bytes differ from default `[OBSERVED]`. Visual specifics `[NOT-ACCESSIBLE]` here.
- **Profile** has **default + scrolled** desktop states (`14_profile_default_desktop.png`,`15_profile_scrolled_desktop.png`); `15` byte-identical to `14` `[OBSERVED]`; visual specifics `[NOT-ACCESSIBLE]` here.
- **Shopping** has a **default** desktop state (`16_shopping_default_desktop.png`); no checkout/purchase state captured. `[OBSERVED]` filename. `[NOT-ACCESSIBLE]` checkout.
- **Login** has a **login page** (`17_login-page_default_desktop.png`) and a **login modal** overlay (`18_login-modal_default_desktop.png`) desktop state. `[OBSERVED]` filenames. Specifics `[NOT-ACCESSIBLE]` here; `[LOGIN-REQUIRED]` anything beyond.

## 4. Layout regions — what is verifiable vs not

| Region | Status | Evidence / basis |
| --- | --- | --- |
| Global header / top navigation | `[NOT-ACCESSIBLE]` visually; presence `[INFERRED]` on all pages | can't view pixels; no DOM retained |
| Primary content area | `[NOT-ACCESSIBLE]`; page-specific `[INFERRED]` | screenshots exist per page |
| Footer (incl. signup area on landing) | footer-signup state captured on landing `[OBSERVED]` filename; specifics `[NOT-ACCESSIBLE]` here | `03_landing_footer-signup_desktop.png` |
| Login modal overlay | login-modal state captured `[OBSERVED]` filename; specifics `[NOT-ACCESSIBLE]` here | `18_login-modal_default_desktop.png` |
| Content grid / masonry | `[INFERRED]` for image-heavy pages (explore/board/profile/shopping); `[NOT-ACCESSIBLE]` exact layout | no measured layout; can't view |
| Scroll behavior | scrolled variants captured on landing/explore/board/profile `[OBSERVED]` filenames; but see byte-identical notes `[OBSERVED]` | `02`,`05`,`07`,`09`,`13`,`15` screenshots |

## 5. Responsive layout

- **Viewport coverage:** landing captured at **desktop + tablet + mobile**, default + scrolled (+desktop footer-signup); all other pages desktop-only. `[OBSERVED]` filenames + `01`.
- **Viewport sizes** per `01`: desktop `1440x900`, tablet `768x1024`, mobile `390x844`. `[OBSERVED]` per `01`; actual PNG pixel dims not independently measured here.
- **Responsive reflow specifics** (column counts, hidden elements, mobile navigation differences) cannot be asserted without viewing pixels → `[NOT-ACCESSIBLE]`, pending human review. No claim is made.
- **Artifact-size signal:** mobile landing PNG (`06_landing_default_mobile.png`, 78,157 B) is markedly smaller than tablet/desktop; not a layout measurement. `[OBSERVED]` bytes. Not used to infer visual structure.

## 6. What cannot be verified here (honest limits)

- Exact visual content, colors, fonts, spacing, component types of any screenshot. `[NOT-ACCESSIBLE]`
- Actual rendered pixel dimensions inside PNGs. `[NOT-ACCESSIBLE]`
- Specific header/nav/footer element inventory from pixels. `[NOT-ACCESSIBLE]`
- Whether `09` actually shows a login/“gate” overlay (name only; bytes == `08`). `[OBSERVED]` gap.
- Whether `15` actually differs visually when scrolled (name only; bytes == `14`). `[OBSERVED]` gap.
- Anything in logged-in areas. `[LOGIN-REQUIRED]`

See `08_ux-assessment.md`, `09_open-questions-and-next-steps.md`, `evidence/INDEX.md`.
