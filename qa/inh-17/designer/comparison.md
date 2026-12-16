# INH-17 Home v2: designer comparison (built site vs reference)

Method: built HEAD (ff36f15, step 6) with `npm run build`, served `dist/` on port 4401 (started and stopped by me), Playwright Chromium at 1440 and 390, motion switch off (final state), plus pinned cleanup at 0/50/100 % with motion on, plus dark theme. Reference crops are from `inherit-home-v2/.../reference/screenshots/` (frames are 916 px wide for 1440 px, so ours is scaled to 0.636 for side by side; zooms are 2x). Scripts: `shoot.mjs`, `cl.mjs`, `hi*.mjs`, `ov*.mjs`, `mk.py` in this folder.

Verdict: layout, type, spacing, copy and colour match the reference to within 1 to 2 px at nearly every point. Section positions line up (services, process, founder, band edges identical after a constant 7 px offset created by the deliberate hero fix). One real visual defect was found (circles drawn incomplete in the final state), plus three minor ones. No clipping or horizontal overflow at 390, 360 or 1440.

## Images (left reference, right ours)

| File | What |
|---|---|
| `c1-hero-symptoms.png` | hero, margin notes, marquee, symptoms (ref part 1 right) |
| `z1-headline.png`, `z2-sub-pills.png`, `z3-notes.png` | 2x zooms: headline marks, sub copy/circle/ticks/CTAs, margin notes |
| `c2-services-cleanup-top.png` | symptom card tails, services list, cleanup heading (ref part 2 left) |
| `c3-cleanup-start.png` | cleanup stage at pin start (ref stitched from parts 2+3) vs ours at progress 0 |
| `c4-cleanup-mid-end.png` | ours at 50 % and 100 % (no reference for these) |
| `c5-process-takeovers.png` | process, takeovers heading (ref part 4 left) |
| `c6-case-cards.png` | case card bottoms (ref part 5 right top) |
| `c7-founder-band-top.png` | founder + band top (ref part 5 right) |
| `c8-dark-hero-symptoms.png`, `c9-dark-sections.png` | dark mode |
| `raw/` | full-page captures: `d1440-full`, `d390-full`, `dark1440-full`, `dark390-full`, band, zooms |

## Differences table

Class key: **OVR** deliberate override (brief), **SPEC** follows spec over screenshot (brief), **OK** acceptable, **DEFECT** fix.

### Hero and symptoms (c1, z1 to z3)

| # | Difference | Class | Note |
|---|---|---|---|
| 1 | Header: ours has a moon theme toggle left of the motion switch; ref has only "motion: on". Our capture shows "motion: off" because I forced final state. | OK | v1 header kept (brief: do not break theme toggle). |
| 2 | "left behind." underline: ref is three broken pieces plus a broken second line; ours is one continuous stroke plus a shorter second stroke. | SPEC | Brief item "broken underline" fix. |
| 3 | "rewrite" strike: ref shows gaps and a short second stroke (mid-draw/dash bug); ours is two full strokes via clip wipe. Caret, "take over" insert position, size and angle match. | SPEC | Spec 3.2 (wipe for strikes). |
| 4 | "Fixed prices. Paid on results." sits 5 px lower than ref (8 px CSS); pills, CTAs, marquee, symptoms all shift by the same 7 px at 0.636 scale. Circle top no longer crosses the line above. Our circle uses padY 8 (ref 5). | SPEC | Brief item "circle clipping the line above". Check the cumulative shift is only this (it is; services and process re-align). |
| 5 | Margin notes 1 to 4, arrow, mono label, dashed rule: same copy, size, angle, x/y within 2 px. | OK | |
| 6 | Signature: "Zubair" instead of "[Founder first name]"; right aligned at -3 deg like spec. Ours is visibly smaller because the word is shorter, same font size. | OVR | Brief item 4. |
| 7 | Marquee shows a different scroll offset ("C# · SQL Server" vs "rver · 400k lines"). | OK | Animated; same items. |
| 8 | Ticks, pill style, CTA ring button, "See the case studies" link: identical. | OK | |
| 9 | **Hero circle around "Fixed prices. Paid on results." is drawn incomplete in the final state**: the left half of the loop (bottom-left, left side, top-left return) is missing, so it reads as a hook over the top and right and a short tail below. Same in the reference (it has the identical gap), so it is a copied bug, not a regression. See `raw/hero2x.png` vs `raw/hero2x-nodash.png` (same page with the dash removed: a clean overshooting oval). | **DEFECT** (shared with ref) | See D1. |
| 10 | Symptoms heading, dek, three cards, "most of our calls right now" note under the 02 label: same. Note text colour/size/angle match. | OK | Copy needs approval (PLACEHOLDERS). |

### Services and cleanup (c2, c3, c4)

| # | Difference | Class | Note |
|---|---|---|---|
| 11 | Services heading, dek, note "Not sure? Most teams start with the cleanup" and down arrow, 5 rows, prices, hairlines: pixel aligned. | OK | |
| 12 | Price circle: ours padX 6 / padY 9, ref padX 14 / padY 10. Ours hugs the text: the left stroke touches the "f" and the right stroke touches the final "0"; the ref oval stands clear and also runs into the arrow. | OVR (arrow clear, commit d01131a) with a **DEFECT** in the amount | See D2. |
| 13 | Ref price shows "€" only; no AUD switch in ours. | OVR | Brief item 1. |
| 14 | Cleanup at pin start (progress 0): heading, dek, counter 400,212, "illustrative" label, day 1 of 5, link, editor tab bar "0 lines removed · checks green", 26 lines, line numbers: identical. | OK | c3. |
| 15 | Cleanup in motion-off / no-JS shows the final state (141,880, 13 lines, "14 lines removed") and is not pinned, so section height is 752 not 2300 and stage is vertically centred. Ref only shows the start state. | OK | Spec 6: final state without JS/motion. |
| 16 | Removed lines at 50 %: grey, struck, on sunk background, not red; added `Validate(b);` line tinted green at 100 %. | OK | Spec 3.1 / 6. |
| 17 | Hairline `border-top: 1px` above the teal band (`.loud`) is not in the reference. | OK | Reads as a section divider before the panel wipes in; trivial. |

### Process, cases, founder, band (c5, c6, c7, band)

| # | Difference | Class | Note |
|---|---|---|---|
| 18 | Process: heading, timeline, four steps, ring on 01, note "You can stop after this one. Really.": aligned. Step 01 text wraps one word earlier in ref ("read in 5 working days" vs ours "read."): copy is v1's shorter line. | OK | v1 copy kept. |
| 19 | **Process circle around "Free codebase read" is incomplete in the final state**, the same way as the hero circle (left half of the loop missing). Ref has the same gap. | **DEFECT** (shared with ref) | D1. |
| 20 | Section heading: ref "Takeovers", meta "4 files"; ours "Cases", "3 files". The three cards use the real case studies, so the card copy, titles and figures (300, 45, 12) differ from the ref placeholders ("[Outcome: ...]", "6→2"). | OVR for card content (real case studies, brief says case-study files are the source). Heading word: **needs a decision** | D3. |
| 21 | "zero downtime" double underline: ours underlines "without stopping" in card 1 because that phrase exists in the real title. Same weight, double stroke, position under the words. | OK | Pen note copy needs approval. |
| 22 | Open source / Proof section is present in ours and absent from the ref frames. | OK | Spec table row 9: "unchanged". |
| 23 | Founder: no portrait, facts list on the right, copy "16+ years", link "Zubair on LinkedIn" instead of "More about us"; signature "Zubair" under the quote, left aligned, ~34 px. | OVR | Brief items 2 and 4. |
| 24 | Band: teal #0B6B59, READ / BEFORE / WE / TOUCH. with mint underline, mono clone line, body copy, CTA, READ-ONLY stamp at -8 deg, promise row: same geometry (words top 116 px from band top, right column x 835 px, padding 96/104). Copy identical to reference. | OK | |
| 25 | CTA in ours is a compact pill. In the reference the same markup sits in a flex column with default `align-items: stretch`, which would stretch it across the right column; ours sets `align-items: flex-start` on `.loud__side`. | OK | Reference screenshots do not show the CTA. Looks intended (the Loud frame shows a compact pill). Flag so the founder can confirm. |
| 26 | The ref left frame (Loud.dc.html: "direction 05", scrub control, shorter copy) is a design-canvas side exploration, not part of Home. Not built, correctly. | OK | |

### Dark mode (c8, c9)

| # | Check | Result |
|---|---|---|
| 27 | Pen colour switches to #FF8A6B on #0F1311 | 8.1:1, strike/underline/circle/ticks/notes all legible. OK |
| 28 | Band stays teal in dark (spec), footer stays dark, cleanup counter mint, editor dark | OK |
| 29 | Light mode pen #BF3418 on #F4F2EC | 5.04:1 (AA). OK |
| 30 | Band: #D3EBE2 body on #0B6B59 5.14:1, #F4F2EC on #0B6B59 5.75:1. Mint #5CD6B2 on teal is 3.59:1 but only used for the underline, cursor and stamp background (graphics/large). | OK |

### 390 px (`raw/d390-full.png`, `raw/phone-hero.png`)

No horizontal overflow at 390 or 360 (`scrollWidth == innerWidth`). No clipped text found by script (the only elements wider than the viewport are lines inside the existing open-source code box, which scrolls inside its own container, v1 behaviour). Visual review: hero strike plus "take over" insert fit, underline wraps with the line, margin notes stack below with a dashed top rule, signature right aligned, pills wrap to two rows with ticks inside the box, services notes stack, cleanup is not pinned and shows the 13-line final state, process stacks vertically, cases stack, band words fit at 88 px, stamp and promises stack, footer fine.

| # | Phone finding | Class |
|---|---|---|
| 31 | Price circle at 390 touches the "f" and "0" (same as D2) | DEFECT (D2) |
| 32 | Hero circle at 390: top stroke clears the line above, loop incomplete (D1) | DEFECT (D1) |
| 33 | Text links such as "See the case studies" are 22 px high. They are inline text links from v1, WCAG 2.1 AA has no size minimum and 2.2 AA treats this as an inline/spacing case. Buttons and the CTA are 44 px or more. | OK, pre-existing |

## Defects to fix

**D1. Circles draw incomplete in the final state (hero, process; priority medium, visible).**
Cause: `src/styles/pen.css` line 11 sets `stroke-dasharray: 1` with `pathLength="1"` and `vector-effect: non-scaling-stroke` on every `.pen-svg path`. In Chrome the combination mis-scales the dash on wide, short boxes (the exact bug the spec describes for underlines), so with `stroke-dashoffset: 0` only about 60 to 70 % of the loop is painted. It happens on `.h2x__promise` (hero) and the `.step__h` circle, not on the narrower services price. Expected: the whole overshooting oval is visible when the animation has finished and with motion off, JS off and reduced motion.
Fix (CSS only, no markup change): after the draw animation completes, drop the dash. For example, in `pen.css` add `[data-reveal="pen"][data-in] .pen-svg:not([data-wipe]) path { animation: pen-draw var(--pd) ... forwards, pen-undash 0s linear calc(var(--pk) + var(--pd)) forwards; } @keyframes pen-undash { to { stroke-dasharray: none; } }`, and set `stroke-dasharray: none` in the `.in-motion-off`, `html:not(.js)` and reduced-motion final-state rules. Alternative that keeps one mechanism: draw circles, ticks and arrows with the same left-to-right `clip-path` wipe as underlines (`data-wipe`), as the spec does for underlines. Verify: at 1440 the hero circle, process circle and price circle should all match `raw/hero2x-nodash.png`; tick marks and the arrows must still look the same. The reference has the same bug, so this goes beyond "identical copy". The founder said not to stop at close enough, so I recommend fixing it, but it is a change from the screenshots: confirm with Zubair if you prefer a literal copy.

**D2. Price circle hugs the amount (priority low).**
`src/pages/index.astro` line 130: `<PenCircle at={500} padX={6} padY={9}>`. The stroke touches "f" (left) and "0" (right). Reference padX is 14, padY 10 but then runs into the arrow. Expected: the loop clears both ends of "from €3,500" by about 6 to 8 px and still stops short of the arrow glyph. Make the price span add right padding or margin (e.g. `.in-offer__price .mark { margin-right: 6px; padding-left: 4px }`) and use padX 10, so the oval sits clear on both sides without overlapping the arrow. Check at 1440 and at 390.

**D3. Heading word "Cases" vs "Takeovers" (needs a decision, not a pure defect).**
Reference and spec table use "Takeovers" (path `~/case-studies · 4 files`). Ours keeps v1 "Cases" and `3 files` (`<SectionHead path="case-studies" meta=... word="Cases">`). Not in the brief's override list, so a strict copy would use "Takeovers". The content under it is real case studies of several kinds (cleanup, takeover, public-sector ERP), where "Takeovers" is slightly narrower, and the page already uses "Cases" in v1. Recommend asking Zubair; if "Takeovers" is chosen, change `word="Takeovers"` in `src/pages/index.astro` (line ~130) and keep the file count dynamic.

**D4 (optional, low). Band hairline.** `.loud { border-top: 1px solid var(--rule) }` in `src/styles/loud.css` line 4 is not in the reference. Remove it for an exact copy, or keep it as a divider. No visual harm either way.

## Not checked
Motion timing and sequencing (covered by qa-lead's mode script), Lighthouse, Playwright with JS off (covered by `qa/inh-17-modes.mjs`). I compared final states and the cleanup progress frames only.
