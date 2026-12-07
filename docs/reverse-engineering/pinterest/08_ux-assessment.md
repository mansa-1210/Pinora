# UX Assessment

UX assessment of the public, logged-out Pinterest web interface, **grounded in existing evidence only**. **No invented UX issues; no unsupported claims.** Because pixels cannot be viewed in this environment, UX-specifics are `[INFERRED]` or `[NOT-ACCESSIBLE]`, not `[OBSERVED]`.

> **Verification limit.** No image input; no DOM/a11y/interaction capture; pixels not re-viewed; no pixel measurements. Many UX judgments require human re-opening of the referenced PNGs. See `evidence/INDEX.md`, `02_interface-and-layout.md`.

**Labels (exact):** `[OBSERVED]` `[INFERRED]` `[LOGIN-REQUIRED]` `[NOT-ACCESSIBLE]`. Screenshot shorthand `NN` = `evidence/screenshots/NN_*.png`; `01` as document = `01_workflow-and-tooling.md`.

## 1. What can honestly be assessed here

**Verifiable (non-pixel) observations:**
- **Responsive coverage:** landing captured at desktop + tablet + mobile, default + scrolled (+desktop footer-signup); other pages desktop-only. `[OBSERVED]` filenames + `01`.
- **State coverage:** default + scrolled states captured for landing, explore(named), board, profile(named). `[OBSERVED]` filenames.
- **Scrolled-capture integrity issues:** `09` byte-identical to `08`; `15` byte-identical to `14`. `[OBSERVED]` (affects evidence quality, see §3).
- **Numbering gap:** no `10`/`11`. `[OBSERVED]`.
- **Login UX surfaces present:** login page + login modal + signup-footer + login-prompt intent. `[OBSERVED]` names + `01`; specifics `[NOT-ACCESSIBLE]` here.
- **Mobile artifact smaller:** `06_landing_default_mobile.png` 78,157 B vs tablet/desktop. `[OBSERVED]` bytes; not a UX claim.

**Not verifiable here → `[NOT-ACCESSIBLE]`:** visual hierarchy, color, contrast, typography, spacing, alignment, component styling, motion, exact reflow at breakpoints, specific accessibility attributes, copy quality, error states, empty states, loading states. Pending human pixel review + retained a11y/DOM evidence.

## 2. UX observations (evidence-scoped; confidence-labeled)

| Theme | Assessment | Confidence | Evidence |
| --- | --- | --- | --- |
| Responsive design intent | landing designed/tested across 3 viewports | `[INFERRED]` | landing screenshots `01_landing_default_desktop.png` through `07_landing_scrolled_mobile.png`, `01` §2 |
| Content breadth | image-heavy discovery pages (explore/board/profile/shopping) + landing | `[INFERRED]` | `08`,`12`,`14`,`16` screenshots names |
| Scrolled continuation | scrolled states captured; **two scrolled captures are byte-identical** to defaults | `[OBSERVED]` for identity; `[INFERRED]` for intent | `09`≡`08`, `15`≡`14` |
| Login friction | login page + modal + footer-signup + login prompts | `[INFERRED]` | `17`,`18`,`03`,`01` |
| Footer/signup | footer-signup state on landing desktop | `[INFERRED]` | `03_landing_footer-signup_desktop.png` name + `01` |
| Shopping UX | shopping page default only; no checkout UX captured | `[NOT-ACCESSIBLE]` | `16_shopping_default_desktop.png` name; no checkout evidence |

## 3. Evidence-quality / UX-process findings (verifiable, not product-UX claims)

1. **Scrolled-state evidence gaps.** `09_explore_scrolled-gate_desktop.png` is byte-identical to `08_explore_default_desktop.png`; `15_profile_scrolled_desktop.png` byte-identical to `14_profile_default_desktop.png`. `[OBSERVED]` → cannot substantiate scrolled/gate UX from these artifacts. Recommend human verification + (if a genuine gap) re-capture **within rules** (not done here).
2. **Numbering gap** (`10`/`11` absent). `[OBSERVED]` → no evidence for those; don't infer content.
3. **No pixel verification in this environment.** `[OBSERVED]` about environment → UX claims capped at `[INFERRED]`/`[NOT-ACCESSIBLE]`.
4. **Responsive evidence asymmetric:** full 3-viewport set only for landing. `[OBSERVED]`

## 4. Honest non-claims

- No claim of specific accessibility compliance/violations (WCAG etc.). `[NOT-ACCESSIBLE]`
- No claim of specific visual-UX issues (contrast, hierarchy, clutter) without pixel review. `[NOT-ACCESSIBLE]`
- No claim of interaction quality/latency/feedback (no interaction log). `[NOT-ACCESSIBLE]`
- No claim about logged-in UX. `[LOGIN-REQUIRED]`
- No invented recommendations presented as observed defects; suggestions (if any) are `[INFERRED]` / process notes.

## 5. Next verification (not performed here)

Human re-open of PNGs; retained DOM + accessibility snapshot; pixel measurements; targeted logged-out re-capture **only if a genuine gap** (e.g., resolve `09`/`15`); nothing logged-in. See `09_open-questions-and-next-steps.md`.
