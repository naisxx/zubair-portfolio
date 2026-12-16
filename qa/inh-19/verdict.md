# INH-19 QA verdict

**PASS** at HEAD 00aaf48 (5720615, dbf5dfa, f438e9b, 00aaf48 on cbf6b5f). No defects found. One margin risk (Lighthouse perf, below).

Method: fresh `npm run build` (+ `scripts/check-build.mjs`, OK), served by `scripts/preview.mjs` on port 4519 (started/stopped by PID), real scrolling in steps with Playwright, animations paused and sampled for frames. No site code edited. Scripts and evidence: `qa/inh-19/qa/` (`a.mjs`, `a2.mjs`, `a3.mjs`, `vt.mjs` = A; `b.mjs` = B; `c.mjs`, `c2.mjs` = C; `reg-*.mjs` = regression copies of the INH-18 scripts pointed at port 4519), frames in `shotsA/ shotsB/ shotsC/`, Lighthouse JSON `qa/inh-19/lh-*.json`.

## A. Pen marks, notes and band wait until in view: PASS
- At load (scrollY 0), 1440 and 390, light and dark: 0 of 8 non-hero pen/band triggers have `data-in`, 0 running animations in them; the hero trigger is `data-in` and plays.
- Real scrolling in 120 px steps: each trigger got `data-in` when its top was at 0.52 to 0.65 of the viewport height (1440: 0.61, 0.64, 0.55, 0.56, 0.54, 0.56, 0.60; 390: 0.65, 0.59, 0.52, 0.65, 0.60, 0.65, 0.53). Never earlier than 65 % (+ one 120 px step tolerance), none missed. Band: sentinel at 0.55 / 0.57 of the viewport.
- Frames: element parked at 88 % of the viewport (fresh page, jump scroll): no `data-in`, no pen ink (ink counts 0 in own box; the few non-zero counts were neighbouring, already seen marks inside the clip). Moved to 40 %: ink appears after the start delay and grows (e.g. note 0 ms, 0 ms, 616 px at 1.5 s, 735 at 3 s; circle 31, 393, 923), then is stable. Delays count from that moment (`shotsA/park-*`).
- Band parked at 80 % for 5 s at 1440 and 390: no `data-in`, panel `inset(100%)`, stamp opacity 0 (`shotsA/band-parked80-*.png`). Moved to 30 %: panel wipes (300 ms), command types (1 s), stamp at 2 s, all complete by 3.2 s.
- No replay: scroll to the bottom, back to the top and down again: `animationstart` events 33 before and 33 after (1440), 34 and 34 (390).
- View Transitions: Home, scroll 1200 px, go to `/case-studies/`, back: only the hero trigger is `data-in`; unseen sections (and band stamp opacity 0) still wait, also after scrolling to the top.

## B. Stickers peel and stick: PASS
- Every `.in-stamp` (footer x2 on service pages, free-read x5, Home band stamp) is `opacity 0` with no animation and no `data-in` until it is in view (all below-the-fold ones at load, both themes and widths). Siblings stagger by 140 ms.
- Entrance `st-peel`, duration 820 ms (band: delay 2100 ms inside the band sequence). Paused-frame samples at 0, 10, 25, 40, 60, 80, 100 % (`shotsB/`, strips `strip-*.png`): starts held above, tilted (-27 deg at 0 % for the band stamp, vs -8 rest), long soft shadow; ONE visibly curled top-right corner (ink triangle with the paper-white fold) shrinking 96 to 0 px (band) / 53 to 0 px (small stickers); lays down from the left edge, tilt settles to rest with a small overshoot, then flat. Opacity 0 to 1 in the first 10 %. Peak `scale` in the keyframes is 1.06 (declared; the measured bounding-box ratio of 1.03 to 1.04 for small stickers and 1.12 for the large band stamp includes the 3D tilt and rotation, not a scale slam; the old slam was 2.4). Clearly not a stamp.
- Rest: fold width 0 px, opacity 1, filter `drop-shadow(0 0 0 transparent)`, no fold drawn.
- JS off, motion off, reduced motion at 1440 and 390 on `/`, `/free-read/`, `/services/codebase-cleanup/`: 18/18 PASS: opacity 1, `animation: none`, `::before` display none (no fold), tilts kept (-8, 6, -3, -4, 3, -4, 3).

## C. Cartoon restyle: PASS
Measured on the rendered, settled stickers (44 checks: both themes, 1440/390/360, Home, free-read x5, footer x2; log `shotsC/log.txt`):
- Flat fills: the only gradients are the two `linear-gradient(c, c)` same-colour shine bars over the solid body; no radial/conic/url layers.
- All box-shadow layers have 0 blur (paper ring 5 px, ink ring, offset hard shadow 4 px; band stamp 8/3/6 px); at rest `filter` is a zero drop-shadow (nothing blurred).
- Shadow visible in both themes: shadow colour vs page background 16.1:1 (free-read, light), 14.5:1 (footer, dark ink swaps to light ink in dark theme), 2.5:1 on the teal band (dark ink, clearly visible in `shotsC/strip.png`).
- Text contrast #06261F on #5CD6B2 = 8.98:1 everywhere (>= 4.5).
- Tilts kept (-8 band stamp, -8/6/-3/-4/3 free-read, -4/3 footer).
- No overflow and no clipping with the shadow rings included (extent 11 px, band 17 px): at 390 and 360 on `/free-read/` all stickers inside [0, vw] (leftmost box starts at 12 px), Home band stamp 28 to 271 px; scrollWidth equals innerWidth. Footer fine. The one FAIL line in `c.out` (light 1440 band stamp, fold 69 px) was a timing artifact (measured mid-peel); `c2.mjs` re-measures it settled: fold 0 px, opacity 1, hard shadow only.

## Regression
- Build + check-build OK; `inh-17-modes` logic (copy `reg-modes.mjs`) 8/8 PASS; JS total 11,582 B (< 50 KB); 0 third-party requests on 12 pages x 2 widths; 12 pages 200, one h1, no console errors, no overflow (`/services/` has no page, expected 404).
- Theme toggle, motion switch (`in-motion-off`), View Transitions navigation to `/case-studies/` and back: OK, 0 errors.
- INH-18 still works: line-by-line notes (per-line ink: line 1 reaches 1.0 before line 2 passes 0.1, same numbers as INH-18); circles complete in all modes (36/36 angular bins, ink equals natural) and notes unmasked in JS off / motion off / reduced.
- Lighthouse mobile on `/` (7 runs, laptop, headless): perf 99, 95, 99, 94, 96, 95, 95; a11y 100 every run. LCP 1.7 to 1.8 s, CLS 0, TBT 0 to 210 ms.
- No em dashes in added src lines (0); nothing pushed (no remote, no push in reflog).

## Risks (not blocking)
1. Lighthouse perf is at the edge of the target: median 95, one run 94 (INH-18 ran 98 to 99 with TBT 0 to 100 ms, now TBT up to 210 ms). Likely laptop noise plus the new observers and animated shadows, but the margin is gone; re-check on the final host. If it matters, the cheapest lever is to avoid animating `filter: drop-shadow` on the stickers.
2. `git status` shows 8 tracked images in `qa/inh-17/step-6/` modified (not by my scripts; the INH-17 modes script writes there). Restore with `git checkout -- qa/inh-17/step-6` if unwanted.
3. Code-reviewer not run separately; I read the full src diff (site.ts, stickers.css, bundle.css, loud.css, LoudBand.astro): no High findings.
