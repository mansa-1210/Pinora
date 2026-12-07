# Technical Observations

Non-invasive technical observations for the public, logged-out Pinterest web interface, **limited to what is verifiable in this repository**. No proprietary source extraction; no network/DOM capture retained; no pixel viewing; **no invented technical details** about Pinterest's implementation.

> **Scope note.** Technical facts here concern (a) the evidence artifacts themselves, and (b) the Phase-0 REA/workflow record in `01_workflow-and-tooling.md`. Claims about Pinterest's server, JS framework, APIs, auth, or rendering are **not** made without evidence → `[NOT-ACCESSIBLE]`. See `evidence/INDEX.md`.

**Labels (exact):** `[OBSERVED]` `[INFERRED]` `[LOGIN-REQUIRED]` `[NOT-ACCESSIBLE]`. Screenshot shorthand `NN` = `evidence/screenshots/NN_*.png`.

## 1. Evidence-artifact facts (verified this run, read-only)

Verified with REA `inspect_byte_entropy` (reads entire file; SHA-256 + Shannon entropy; **no OCR**; no file modification):

- **Format:** all 16 artifacts are readable **PNG** files; read succeeded for all 16. `[OBSERVED]`
- **Integrity anchors:** per-file SHA-256 recorded in `evidence/INDEX.md`. `[OBSERVED]`
- **Sizes (bytes):** range ~78 KB (`06_landing_default_mobile.png`, 78,157) to ~1.41 MB (`02_landing_scrolled-mid_desktop.png`, 1,405,780); full list in `evidence/INDEX.md`. `[OBSERVED]`
- **Entropy:** file-wide Shannon entropy ~7.98–7.9978 (high; consistent with compressed PNG). REA caveat: *"Entropy does not prove encryption; compressed and encrypted bytes cannot be distinguished."* Not used to infer content. `[OBSERVED]` + REA limitation.
- **Byte-identical duplicates:** `08_explore_default_desktop.png`≡`09_explore_scrolled-gate_desktop.png` (`aebb…65a68`, 445335 B); `14_profile_default_desktop.png`≡`15_profile_scrolled_desktop.png` (`05f7…3c42`, 625905 B). `[OBSERVED]`
- **Numbering gap:** `01`–`09` then `12`–`18`; **no `10_*`/`11_*`.** `[OBSERVED]` directory listing.
- **Screenshot filenames preserved;** none renamed/moved/deleted. `[OBSERVED]`
- **No other evidence types** in `evidence/` (no JSON Evidence bundle, no DOM/a11y export, no HAR/network capture, no source, no `export_evidence_bundle` output). `[OBSERVED]` directory listing.
- **Original screenshots are NOT recaptured** in this run. `[OBSERVED]`

## 2. Capture method facts (from Phase-0 `01_workflow-and-tooling.md`, not re-run)

Recorded in `01` §2/§3; cited, not independently re-verified this run. `[OBSERVED]` per `01`.

- Tooling: REA MCP server **`rea-agents` v`7.0.0`**, protocol **`2026-07-28`**, **`274` MCP tools**, **`6` guided workflows**; client OpenCode; host Windows.
- **Selected workflow:** `capture_browser_scenario` (**launch** mode; owned temporary **logged-out** Chromium profile; **empty storage**; deterministic viewports desktop `1440x900`, tablet `768x1024`, mobile `390x844`) → `inspect_analysis_view` (`kind:"browser-scenario"`) / `export_evidence_bundle`; PNGs to `evidence/screenshots/`.
- **`guided_workflows` (6):** `investigate_feature`, `compare_application_versions`, `verify_reconstruction`, `trace_crash`, `audit_residual_unknowns`, `prepare_bounded_process_capture`.
- **Rejected alternatives (recorded):** built-in workflows (local artifacts/CLI, not live web UI/UX); passive CDP tools; static bundle analysis; Linux/native/mobile/debugger routes.
- **Clean-room rules restated in `01`:** no credentialed login; no CAPTCHA solving; no proprietary source extraction; human-paced bounded actions; `[NOT-ACCESSIBLE]`/`[LOGIN-REQUIRED]` on blocked steps; no bypass.
- **Full 274-tool catalog** in `01` §3.

## 3. Environment facts (this host, this run)

- Working dir `C:\Users\admin\OneDrive\Desktop\Pinora`; docs under `docs/reverse-engineering/pinterest/`. `[OBSERVED]`
- **No image input** for this model; no image-OCR REA tool; screenshots verified non-visually only. `[OBSERVED]` about environment.
- **`grep`/`glob`** currently fail on this host: `EACCES ... WindowsApps\python.exe\rg.exe`; directory + direct-file reads used. Not a project-content fact. `[OBSERVED]`
- **No paid tools** used; REA tools used read-only; **no project files modified** in this run; **no browser workflow started**; no logged-in access. `[OBSERVED]`

## 4. What is NOT claimed (Pinterest internals)

- No claim about Pinterest's **front-end framework, bundler, server stack, APIs, GraphQL/REST, auth mechanism, cookies, CSP, service workers, CDN, or rendering strategy.** `[NOT-ACCESSIBLE]` (no source/DOM/network evidence; none extracted).
- No claim of **dynamic data loading/infinite scroll** mechanics. `[NOT-ACCESSIBLE]`
- No **accessibility-tree** facts (no a11y export retained; pixels unviewed). `[NOT-ACCESSIBLE]`
- No **pixel-level layout measurements**. `[NOT-ACCESSIBLE]`
- No **logged-in** technical behavior. `[LOGIN-REQUIRED]`

See `02_interface-and-layout.md`, `09_open-questions-and-next-steps.md`, `evidence/INDEX.md`, `01_workflow-and-tooling.md`.
