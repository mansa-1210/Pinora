# Evidence Index

Mapping of captured screenshots and retained REA Evidence records to findings in this study.

> **Verification status of this index (this run).**
> The screenshots below were verified as readable PNG artifacts and hashed with REA `inspect_byte_entropy`
> (file-wide SHA-256 + Shannon entropy; no OCR). **Pixel content was not independently re-viewed in this
> environment** — this model does not support image input, and no image-OCR REA tool is available — so
> "Page / State" reflects the filename-declared intent plus `01_workflow-and-tooling.md` conventions, and
> "Supported Findings" is limited to what is verifiable without viewing pixels. Visual findings require human review.
>
> **Viewport** is the viewport declared in the filename and in `01_workflow-and-tooling.md` §2
> (desktop `1440x900`, tablet `768x1024`, mobile `390x844`, per the Phase-0 capture convention); actual rendered
> pixel dimensions inside each PNG were not independently measured in this run.
>
> **Evidence ID / Source:** no durable REA Evidence bundle is retained in `evidence/` (no `export_evidence_bundle`
> output exists). Source = the screenshot file itself; integrity anchor = SHA-256. REA `evidence_id`s produced by
> `inspect_byte_entropy` during this audit are session-ephemeral projections and are not persisted.
>
> **Screenshot filenames are preserved unchanged.** Original numbering is intact, including the gap after `09`
> (no `10_*` / `11_*` files exist on disk; `evidence/` contains only `screenshots/` + this `INDEX.md`).

**Evidence labels used (exact):** `[OBSERVED]` `[INFERRED]` `[LOGIN-REQUIRED]` `[NOT-ACCESSIBLE]`.
Only `[OBSERVED]` facts that do not require viewing pixels are listed as supported findings here; page/state shown as `[INFERRED]`.

| Screenshot File | Evidence ID / Source | Viewport | Page / State | Supported Findings |
| --- | --- | --- | --- | --- |
| `evidence/screenshots/01_landing_default_desktop.png` | source: `evidence/screenshots/01_landing_default_desktop.png`; sha256 `cfe9f016ab61ec62208a9e9aebd43e39735328033c42ea9e988bca3a77766e0f`; 400732 bytes; valid PNG; entropy 7.9932 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Landing, default `[INFERRED]` from name + `01` | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` landing page default state. Visual content not independently verified here. |
| `evidence/screenshots/02_landing_scrolled-mid_desktop.png` | source: `evidence/screenshots/02_landing_scrolled-mid_desktop.png`; sha256 `3848dca2c5abb00f7d5ac9cfd650be1cacee53a012752807ddeb5750be155134`; 1405780 bytes; valid PNG; entropy 7.9963 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Landing, scrolled mid `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed; larger than `01`. `[INFERRED]` scrolled state. Pixels not independently verified. |
| `evidence/screenshots/03_landing_footer-signup_desktop.png` | source: `evidence/screenshots/03_landing_footer-signup_desktop.png`; sha256 `f947a44d874246739fc001b4a1fc784c811cb9da752d8dc46f63cfa4e2f48c8d`; 634924 bytes; valid PNG; entropy 7.9954 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Landing, footer / signup area `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` footer-signup state. `01` records that landing pages were captured incl. login-prompt/footer-signup actions. Pixels not independently verified. `[LOGIN-REQUIRED]` any signup/login target beyond this screen not verifiable here. |
| `evidence/screenshots/04_landing_default_tablet.png` | source: `evidence/screenshots/04_landing_default_tablet.png`; sha256 `f51d9521ebaf176413ab301baf8037fa6448e53da3ab88a9003c54008d553e30`; 549629 bytes; valid PNG; entropy 7.997 `[OBSERVED]` | tablet (`768x1024` per `01`; name) | Landing, default `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` tablet default landing. Pixels not independently verified. |
| `evidence/screenshots/05_landing_scrolled_tablet.png` | source: `evidence/screenshots/05_landing_scrolled_tablet.png`; sha256 `13475e9e4575e881ea8ef5cc5b315b779428c51721d7b9ffd9ceea59cb606c11`; 555579 bytes; valid PNG; entropy 7.996 `[OBSERVED]` | tablet (`768x1024` per `01`; name) | Landing, scrolled `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` scrolled state. Pixels not independently verified. |
| `evidence/screenshots/06_landing_default_mobile.png` | source: `evidence/screenshots/06_landing_default_mobile.png`; sha256 `5cd26729780836d03ec4b0e895ce6020fb52eb72e1484fdcc711fc3eda4fe66d`; 78157 bytes; valid PNG; entropy 7.9781 `[OBSERVED]` | mobile (`390x844` per `01`; name) | Landing, default `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed; notably smaller file than desktop/tablet captures. `[INFERRED]` mobile default landing. Pixels not independently verified. |
| `evidence/screenshots/07_landing_scrolled_mobile.png` | source: `evidence/screenshots/07_landing_scrolled_mobile.png`; sha256 `0a3d00940022d55da7b2fe45e3cb61d01b14d60f532e7a3d3254e926b0871423`; 280475 bytes; valid PNG; entropy 7.9972 `[OBSERVED]` | mobile (`390x844` per `01`; name) | Landing, scrolled `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` scrolled state. Pixels not independently verified. |
| `evidence/screenshots/08_explore_default_desktop.png` | source: `evidence/screenshots/08_explore_default_desktop.png`; sha256 `aebb1978890ea69da4d79985fe9b2ba884497da40f738a7bd0555ec23c565a68`; 445335 bytes; valid PNG; entropy 7.9961 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Explore, default `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` explore page default. Pixels not independently verified. `[OBSERVED]` byte-identical to `09_explore_scrolled-gate_desktop.png`. |
| `evidence/screenshots/09_explore_scrolled-gate_desktop.png` | source: `evidence/screenshots/09_explore_scrolled-gate_desktop.png`; sha256 `aebb1978890ea69da4d79985fe9b2ba884497da40f738a7bd0555ec23c565a68`; 445335 bytes; valid PNG; entropy 7.9961 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Explore, "scrolled-gate" per filename `[INFERRED]` | `[OBSERVED]` artifact exists, valid PNG, hashed. `[OBSERVED]` byte-identical to `08_explore_default_desktop.png` — no verified scrolled/gate difference in pixels; the filename's `scrolled-gate` claim cannot be substantiated from bytes. `[LOGIN-REQUIRED]` any login gate implied by name not visually verifiable here. |
| `evidence/screenshots/12_board_default_desktop.png` | source: `evidence/screenshots/12_board_default_desktop.png`; sha256 `7daee359844dbdebf00fe688cfbf1ba79be6c75f7e650e1177ba648da0b5dae4`; 705008 bytes; valid PNG; entropy 7.9975 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Board, default `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` board page default. Pixels not independently verified. (Numbering skips `10`/`11`; see gap note above.) |
| `evidence/screenshots/13_board_scrolled_desktop.png` | source: `evidence/screenshots/13_board_scrolled_desktop.png`; sha256 `f97cc49d1cbd6b21066dbd4f84181315798f42ae38b6c2a46856fd1ae7e7a85d`; 713138 bytes; valid PNG; entropy 7.9972 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Board, scrolled `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed; distinct bytes from `12`. `[INFERRED]` scrolled state. Pixels not independently verified. |
| `evidence/screenshots/14_profile_default_desktop.png` | source: `evidence/screenshots/14_profile_default_desktop.png`; sha256 `05f7a092bc2ee40aae6ab086ed71015387578975cbedcb4f793f17be9d697c42`; 625905 bytes; valid PNG; entropy 7.9977 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Profile, default `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` profile page default. Pixels not independently verified. `[OBSERVED]` byte-identical to `15_profile_scrolled_desktop.png`. |
| `evidence/screenshots/15_profile_scrolled_desktop.png` | source: `evidence/screenshots/15_profile_scrolled_desktop.png`; sha256 `05f7a092bc2ee40aae6ab086ed71015387578975cbedcb4f793f17be9d697c42`; 625905 bytes; valid PNG; entropy 7.9977 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Profile, scrolled `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[OBSERVED]` byte-identical to `14_profile_default_desktop.png` — no verified scrolled difference in pixels. Pixels not independently verified. |
| `evidence/screenshots/16_shopping_default_desktop.png` | source: `evidence/screenshots/16_shopping_default_desktop.png`; sha256 `c3685f8f317bac1984a0b0542600257bc227b12d36de991d80aa1b44c4d1ed12`; 392996 bytes; valid PNG; entropy 7.9954 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Shopping, default `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` shopping page default. Pixels not independently verified. No pricing/purchase interaction verifiable; `[NOT-ACCESSIBLE]` checkout flow not captured. |
| `evidence/screenshots/17_login-page_default_desktop.png` | source: `evidence/screenshots/17_login-page_default_desktop.png`; sha256 `2a3a30689409560ed855d718aeb404c1aae551038cd8384ac61f65297fda9aaa`; 887480 bytes; valid PNG; entropy 7.9978 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Login page, default `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` login page. Pixels not independently verified. `[LOGIN-REQUIRED]` authenticated areas not captured; no credentials used. |
| `evidence/screenshots/18_login-modal_default_desktop.png` | source: `evidence/screenshots/18_login-modal_default_desktop.png`; sha256 `0f72bcdb5570128094943a1cdd780d1955c42345648b3181d0b591ffae701441`; 230108 bytes; valid PNG; entropy 7.9877 `[OBSERVED]` | desktop (`1440x900` per `01`; name) | Login modal, default `[INFERRED]` from name | `[OBSERVED]` artifact exists, valid PNG, hashed. `[INFERRED]` login modal overlay. Pixels not independently verified. `[LOGIN-REQUIRED]` authenticated areas not captured; no credentials used. |

## Non-screenshot retained evidence

- `docs/reverse-engineering/pinterest/01_workflow-and-tooling.md` — Phase-0/“Step 0” REA tooling & workflow record (`rea-agents` v`7.0.0`, protocol `2026-07-28`, `274` MCP tools, `6` guided workflows; workflow selection; rejected alternatives; full tool catalog). `[OBSERVED]` readable in-repo document.
- No retained REA `evidence_id` bundle, JSON capture, DOM snapshot, accessibility-tree export, network/HAR capture, or `export_evidence_bundle` artifact exists in `evidence/`. `[OBSERVED]` directory listing.
- `grep`/`glob` tooling on this host currently fails (`rg.exe` resolution under `WindowsApps\python.exe`); not a project-content fact. `[OBSERVED]` environment.

## Known evidence gaps (see `09_open-questions-and-next-steps.md`)

- Numbering gap: no `10_*` / `11_*` screenshots on disk. `[OBSERVED]`
- Byte-identical pairs: `08`≡`09`, `14`≡`15`. `[OBSERVED]`
- `09_explore_scrolled-gate` name vs byte-identical-to-`08` content. `[OBSERVED]` gap.
- No visual re-verification in this environment (no image input). `[NOT-ACCESSIBLE]`
- No logged-in evidence; login areas `[LOGIN-REQUIRED]`.
