# INH-17 Home v2: QA verdict

**PASS** at HEAD e3b3762 (71d6052..e3b3762, 8 INH-17 commits). Tested by qa-lead on a fresh `npm run build` served by `scripts/preview.mjs` (port 4517, started and stopped by PID). Nothing in site code was edited.

Scripts: `qa/verify.mjs`, `qa/hero.mjs`, `qa/ui.mjs`, `qa/circ.mjs` (results `qa/verify-result.json`, screenshots `qa/shots/`, Lighthouse JSON `lh/`).

## Spec section 9 checklist
| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | Hero pen sequence in order, matches screenshot | PASS | rAF-sampled animation starts (relative order): strike 3 strokes, "take over" insert, note 1, underline, note 2 + arrow, circle (2 strokes), note 3, 3 ticks (+200 ms each), note 4, signature. Same order as the `at` values 300/1100/1500/2200/2700/3300/3900/4400-4800/5000/5700. `shots/hero-end.png` matches reference layout (designer comparison: within 1-2 px). |
| 2 | Pen marks play once when in view | PASS | All 8 `data-reveal="pen"` blocks start un-marked, get `data-in` only when scrolled to; scroll away and back restarts 0 animations. |
| 3 | Cleanup pin, counter, bar, day, line numbers | PASS | Section 2301 px, stage sticky top 64 px / 780 px. 12 scroll positions (-5 % to 110 %): stage top stays 64, counter 400,212 -> 336,009 -> 246,059 -> 189,337 -> 166,199 -> 147,786 -> 142,257 -> 141,880 (monotonic), bar 100 % -> 35.5 %, day 1..5 of 5 then "day 5 · behaviour unchanged, every check green" at >= 92 %, removed 0 -> 14, line numbers always 1..N contiguous (26 -> 13 rows), struck lines before collapse. Final state held after p=1. |
| 4 | Band sequence, CTA contrast | PASS | Panel clip wipe, words slide staggered, `$ git clone` types from 900 ms (width 0 -> 34ch), stamp slams at 2100 ms (scale 2.4 -> 1, -8 deg, 380 ms). CTA label #0B6B59 on #F4F2EC = 5.75:1, arrow disc 5.75:1; words 5.75, body 5.14, promises 5.75, stamp 8.98. |
| 5 | Motion off / reduced motion / JS off final state | PASS | At 1440 and 390 in all three modes: counter 141,880, bar 35.5 %, "day 5 ...", 14 removed, 0 gone lines visible, stage `position: static`, band panel clip none, words/stamp opacity 1, stamp rotated -8 deg, command fully typed, no pen path with dashoffset, no horizontal overflow. (Only opacity < 1 items are the designed 0.85 second pen strokes.) Screens `shots/motionoff-*`, `reduced-*`, `jsoff-*`. |
| 6 | 390 px: no clipping, notes stack, no pinning | PASS | scrollWidth == innerWidth; stage static, its top moves 1/-199/-399 while scrolling 0/200/400 px (not pinned); margin notes below the draft, 20-370 px wide; band words and stamp fit (`shots/phone-band.png`, stamp 17-263 px). |
| 7 | JS < 50 KB, no third-party, fonts self-hosted | PASS | JS files 4,235 + 4,964 B plus two small inline scripts (~0.6 KB); total ~10 KB. 0 requests off origin on 13 pages (Playwright request log); no external `url()`/`@import`. Caveat 600 loads from `/_astro/caveat-latin-600-normal.*.woff2`; 700 is declared but unused (never fetched). OFL licence at `src/styles/fonts/caveat-OFL-LICENSE.txt`. |
| 8 | Placeholders listed | PASS | `PLACEHOLDERS.md`: signature (text now, optional SVG), cleanup figures (illustrative; no cleanup case exists), "Needs Zubair's approval" table with notes/band copy/promises, NDA findings. |
| 9 | (Overall build) | PASS | `npm run build` incl. `check-build.mjs`: OK (only the example.com site warning, pre-existing). |

## Lighthouse (mobile default, headless Chromium)
Home: perf 99, a11y 100, best-practices 100, SEO 100 (LCP 1.4 s, CLS 0, TBT 100 ms). Also /case-studies/ 99/100, /services/codebase-cleanup/ 98/100.

## Overrides
- EUR only: prices "from €3,500", "from €8,000"; no AUD, no `$`, no currency switch. PASS.
- No founder photo: 0 `<img>` on Home. PASS.
- No "Australia" anywhere on Home (innerText and dist HTML). PASS.
- "Zubair" present 4x (hero note, founder facts/signature); "[Founder first name]" absent. PASS.
- "Read before we touch" kept (band words; line present). PASS.
- No Constellation/Jonas/employer/client names in the Home text; cleanup C# is the reference's illustrative `BookingManager.cs`. PASS.
- New em dashes in src diff since 95e3e52: 0. PASS.
- Cleanup numbers labelled "illustrative". PASS.

## Regression
12 other pages return 200 with one h1; Home's 15 internal links resolve; theme toggle light->dark (pen #ff8a6b, band stays teal), motion switch toggles `in-motion-off`, client navigation to /case-studies/ and /services/codebase-cleanup/ works; no console/page errors. Circles (hero, price, process) are complete ovals and clear the text (`qa/shots/hero-end.png`, `circle-price.png`, `circle-process.png`), fixing the designer's D1/D2.
Git: one commit per step ("INH-17 step 1".."step 6", plus docs and fix commits), no remote configured, reflog has no push.

## Not blocking, for the owner / Zubair
1. Copy needing Zubair's approval and a real conflict to decide: band says "deleted within 30 days" while /security/ and /privacy/ say "[retention period to confirm]"; "5 working days" has no matching page; NDA text does not exist yet. Reported in PLACEHOLDERS.md, deliberately unresolved. Also "most of our calls right now" and "paid on results".
2. Designer open item D3: Cases section heading kept as "Cases" (reference says "Takeovers"); decision for Zubair.
3. Unused Caveat 700 @font-face (never downloaded; harmless).
4. Lighthouse run was one pass per page on a laptop; perf varied 98-99, margin is 3+ points.
5. Code-reviewer not run separately; I skimmed `cleanup.ts`, `loud.css`, `LoudBand.astro`, `CleanupScrub.astro` and found no High issues.
