# Pinora — Pinterest Reverse-Engineering Documentation

Clean-room, **logged-out** reverse engineering of the public Pinterest web interface (`https://www.pinterest.com/`), producing durable product/UX/technical documentation for **Pinora**. This folder contains **documentation only** — no application code, no scaffolding, no build artifacts.

> **This run's honesty note.** This model **cannot view images** in this environment, and no image-OCR REA tool is available. The 16 existing screenshots were verified as readable PNG artifacts and hashed (`inspect_byte_entropy`; SHA-256 + entropy; **no OCR**), but **pixel content was not independently re-viewed here**. Visual claims are therefore marked `[INFERRED]` (from filenames + Phase-0 conventions) or `[NOT-ACCESSIBLE]`, not `[OBSERVED]`. Two byte-identical pairs and a numbering gap were verified (see §"Known limitations"). **No content was invented.**

## 1. Project scope

- **Subject:** public, logged-out Pinterest web UI — interface & layout, navigation/sitemap, user workflows, features, technical observations, login-gated/inaccessible areas, UX assessment, open questions.
- **Clean-room rules (non-negotiable):** no credentialed login; no access to logged-in Pinterest pages; no bypassing authentication; no CAPTCHA solving; no extraction of proprietary source code; human-paced bounded actions; no paid tools.
- **Output:** Markdown documentation under `docs/reverse-engineering/pinterest/`, cross-linked, with verifiable evidence references.

## 2. Folder structure

```
docs/reverse-engineering/pinterest/
├── 00_README.md                      ← this file
├── 01_workflow-and-tooling.md        ← Phase 0 / Step 0 (completed; preserved unchanged)
├── 02_interface-and-layout.md        ← interface & layout
├── 03_sitemap-and-navigation.md      ← observed sitemap & navigation
├── 04_user-workflows.md              ← user workflows
├── 05_feature-analysis.md            ← feature inventory & analysis
├── 06_technical-observations.md      ← technical observations (non-invasive)
├── 07_login-gated-and-inaccessible.md← login-gated & inaccessible inventory
├── 08_ux-assessment.md               ← UX assessment
├── 09_open-questions-and-next-steps.md← open questions & next steps
└── evidence/
    ├── INDEX.md                      ← evidence index (16 screenshots + retained records + gaps)
    └── screenshots/                  ← 16 PNGs (unchanged; original filenames preserved)
```

## 3. Method

1. **Phase 0 — REA workflow & tooling discovery** (completed; see `01_workflow-and-tooling.md`). Not repeated here.
2. **Evidence reuse:** existing captures are used first; nothing is recaptured; no logged-in access; no source extraction.
3. **Evidence-grounded writing:** every claim is labeled; gaps are documented rather than guessed.

### Selected workflow (from `01`, not re-run)
Controlled logged-out Chromium scenario + retained view inspection (`capture_browser_scenario` → `inspect_analysis_view` / `export_evidence_bundle`); desktop `1440x900` / tablet `768x1024` / mobile `390x844`; PNGs to `evidence/screenshots/`; findings indexed in `evidence/INDEX.md`. (Recorded in `01_workflow-and-tooling.md` §2. In this audit run, no new capture was performed.)

## 4. Evidence conventions & labels

Exact labels (used consistently across all documents and the evidence index); extra qualifiers are placed **outside** the brackets:

- **`[OBSERVED]`** — directly verifiable from a source in this repo (a screenshot's existence/name/format/hash/size; a readable in-repo document; a verified byte-identity/numbering fact) **without requiring me to view pixels**, or explicitly stated in a cited in-repo document. Not used for visual content I cannot see.
- **`[INFERRED]`** — a reasoned conclusion drawn from observed evidence (e.g., page/state inferred from a screenshot filename + Phase-0 conventions). Not an independent observation.
- **`[LOGIN-REQUIRED]`** — the area/interaction exists only behind Pinterest authentication, or its evidence would require logged-in access; not verified; no bypass performed. Also used where a screenshot name implies login/signup/login-gate but pixels are unverified.
- **`[NOT-ACCESSIBLE]`** — evidence/route/feature cannot be verified from existing evidence in this environment (incl. no image-viewing capability here), or is not captured; not asserted.

**Rules:** never present assumptions as observations; never invent routes, features, interactions, or technical details; unknowns are documented, not filled in. Where pixel-level verification is required, a human should re-open the referenced PNG.

**Screenshot references:** screenshots live in `evidence/screenshots/`; **full `.png` filenames are used** (and resolve to existing files). For readability, prose sometimes uses shorthand `NN` meaning the screenshot whose filename begins `NN_` in `evidence/screenshots/` (e.g., `09` = `09_explore_scrolled-gate_desktop.png`). **`01` as a document reference** means `01_workflow-and-tooling.md`, distinct from screenshot `01_landing_default_desktop.png`. `evidence/INDEX.md` uses full `evidence/screenshots/<file>` paths. Screenshot filenames are preserved; no `10_*`/`11_*` exist.

## 5. Evidence base

- **Step 0 document:** `01_workflow-and-tooling.md` (326 lines; `rea-agents` v`7.0.0`, protocol `2026-07-28`, `274` MCP tools, `6` guided workflows; full 274-tool catalog). `[OBSERVED]` readable in-repo.
- **Screenshots:** 16 PNGs in `evidence/screenshots/` (names preserved). See `evidence/INDEX.md` for per-file source + SHA-256 + viewport + page/state + supported findings. `[OBSERVED]`
- **No retained REA Evidence bundle** (no `export_evidence_bundle` output), **no DOM/accessibility/network capture**, **no proprietary source** in `evidence/`. `[OBSERVED]`
- **Capture origin:** screenshots were produced in a prior logged-out session per `01`; this run did not recapture. `[OBSERVED]` per `01` + filenames; pixels not re-viewed here.

## 6. Status (this run)

- Phase 0 (REA tooling): **completed** (`01`), preserved.
- Evidence index: **populated** (`evidence/INDEX.md`, 16 rows + retained records + gaps).
- Documents `00`, `02`, `03`, `04`, `05`, `06`, `07`, `08`, `09`: **created/completed** this run with honest labeling.
- **Completeness vs. truth:** structure is complete; several visual/interaction claims are honestly marked `[INFERRED]`/`[NOT-ACCESSIBLE]` pending human pixel review. No unsupported claims; no invented content.

## 7. Known limitations

- **No image input in this environment;** cannot re-view screenshots; no OCR; pixel-level verification deferred. `[OBSERVED]` about this environment.
- **`grep`/`glob`** on this host currently fail (`rg.exe` resolution under `WindowsApps\python.exe`); directory reads + direct-file reads used instead. Not a project-content fact. `[OBSERVED]`
- **Screenshot numbering gap:** no `10_*`/`11_*`. `[OBSERVED]`
- **Byte-identical pairs:** `08`≡`09`, `14`≡`15`. `[OBSERVED]`
- **`09_explore_scrolled-gate`** filename vs byte-identical-to-`08` bytes. `[OBSERVED]` gap.
- **No logged-in evidence;** login areas `[LOGIN-REQUIRED]`.
- **Routes** are limited to what evidence supports; unobserved routes are `[NOT-ACCESSIBLE]`, not invented.
- See `09_open-questions-and-next-steps.md` for full residual unknowns & next steps.

## 8. Cross-references

- Workflow & tooling: `01_workflow-and-tooling.md`
- Interface & layout: `02_interface-and-layout.md`
- Sitemap & navigation: `03_sitemap-and-navigation.md`
- User workflows: `04_user-workflows.md`
- Feature analysis: `05_feature-analysis.md`
- Technical observations: `06_technical-observations.md`
- Login-gated & inaccessible: `07_login-gated-and-inaccessible.md`
- UX assessment: `08_ux-assessment.md`
- Open questions & next steps: `09_open-questions-and-next-steps.md`
- Evidence index: `evidence/INDEX.md`
