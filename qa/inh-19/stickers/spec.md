# INH-19 B - flat cartoon sticker

Mock: `mock.html` (open directly; has a Replay button for the stick-on). Screenshots: `mock-1440.png`, `mock-390.png` (teal band light+dark theme, light paper, dark paper; every instance), `zoom-band.png`, `zoom-footer-light-dark.png`.
No alternates: one direction, as briefed.

## What changed vs the vinyl version
Removed: both gradients, the sheen, the noise SVG, `filter: drop-shadow` (soft blur). Now only flat solid fills and `box-shadow` rings (no blur anywhere), pure CSS, no JS, no new assets.

Layers, outside in (all follow the rounded shape):
1. Hard offset shadow, 4 px down-right (6 px on the band), no blur. Colour `--st-shadow` = `var(--ink)`: dark ink on light pages, light ink (#ECEAE3) in the dark theme, so it stays visible on the dark footer. Fixed #06261F on the teal band.
2. Thin dark outline (2 px, 3 px band) #06261F. Defines the cut edge on light paper.
3. Die-cut border, paper #F4F2EC, 5 px (8 px band). On dark paper this is the visible edge.
4. Body outline 3 px (4 px band) #06261F, then mint #5CD6B2 body.
5. Flat shine: one white stroke (12x3 px, band 24x5) plus one dot, top-left, in the padding area so they never touch the text.

Text: IBM Plex Mono 500 (heaviest weight shipped), #06261F on #5CD6B2 = **8.98:1** (AA 4.5 passes, also for the 10 px caption). Shadow vs page: 16.1:1 on light paper, 15.6:1 on dark paper; on the teal band the dark shadow is 2.5:1 but the paper ring separates it (decorative, not text). Tilts unchanged (`--tilt`, band -8deg).

## Instances (grep of `src\`, all in the mock at real label sizes)
`Footer.astro:16` x2; `free-read/index.astro:51, 52` (absolute on docstack), `:78`, `:141`, `:143`; `LoudBand.astro:16` (`.loud__stamp`). `.tag` is not a sticker (unchanged).

## Paste-ready CSS
### 1. `src/styles/bundle.css`
Replace lines 111-128 (from the `/* ---------- Stamp ---------- */` comment through `.in-stamp small {...}`) with exactly:

```css
/* ---------- Stamp: flat cartoon die-cut sticker (shared by .in-stamp and .loud__stamp) ---------- */
.in-stamp, .loud__stamp {
  --st-body: #5CD6B2; --st-ink: #06261F; --st-line: #06261F; --st-cut: #F4F2EC; --st-hl: #FFFFFF;
  --st-b: 3px; --st-w: 5px; --st-o: 2px; --st-d: 4px; --st-r: 12px; --tilt: -4deg;
  --st-shadow: var(--ink, #06261F); /* adapts: dark ink on light pages, light ink on the dark theme */
  position: relative; box-sizing: border-box; margin: 3px 7px 7px 3px;
  border: var(--st-b) solid var(--st-line); border-radius: var(--st-r);
  background: var(--st-body); color: var(--st-ink); outline: 0;
  box-shadow:
    0 0 0 var(--st-w) var(--st-cut),
    0 0 0 calc(var(--st-w) + var(--st-o)) var(--st-line),
    var(--st-d) var(--st-d) 0 calc(var(--st-w) + var(--st-o)) var(--st-shadow);
  transform: rotate(var(--tilt));
}
/* flat shine: one short stroke and one dot, solid white, no gradient */
.in-stamp::before, .loud__stamp::before, .in-stamp::after, .loud__stamp::after {
  content: ""; position: absolute; top: var(--st-hy, 3px); background: var(--st-hl); border-radius: 3px; pointer-events: none;
}
.in-stamp::before, .loud__stamp::before { left: var(--st-hx, 8px); width: var(--st-hw, 12px); height: var(--st-hh, 3px); }
.in-stamp::after, .loud__stamp::after { left: calc(var(--st-hx, 8px) + var(--st-hw, 12px) + 5px); width: var(--st-hh, 3px); height: var(--st-hh, 3px); border-radius: 50%; }
.loud__stamp { --st-b: 4px; --st-w: 8px; --st-o: 3px; --st-d: 6px; --st-r: 20px; --tilt: -8deg; --st-shadow: #06261F; --st-hy: 6px; --st-hx: 14px; --st-hw: 24px; --st-hh: 5px; margin: 40px 17px 17px 11px; }
.in-stamp { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 9px 14px; font: 500 13px/1.1 var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; }
.in-stamp small { font-size: 10px; letter-spacing: 0.04em; text-transform: none; opacity: 1; }
```

### 2. Stick-on animation (same file, directly after the block above)
```css
/* stick-on: lifted with a long hard shadow, pressed flat (shadow collapses), snaps to rest. Trigger by adding .is-in */
@keyframes st-press {
  0%   { opacity: 0; transform: rotate(var(--tilt)) scale(1.16); box-shadow: 0 0 0 var(--st-w) var(--st-cut), 0 0 0 calc(var(--st-w) + var(--st-o)) var(--st-line), calc(var(--st-d) * 3) calc(var(--st-d) * 3) 0 calc(var(--st-w) + var(--st-o)) var(--st-shadow); }
  15%  { opacity: 1; }
  60%  { opacity: 1; transform: rotate(var(--tilt)) scale(.96); box-shadow: 0 0 0 var(--st-w) var(--st-cut), 0 0 0 calc(var(--st-w) + var(--st-o)) var(--st-line), 1px 1px 0 calc(var(--st-w) + var(--st-o)) var(--st-shadow); }
  82%  { opacity: 1; transform: rotate(var(--tilt)) scale(1.03); }
  100% { opacity: 1; transform: rotate(var(--tilt)) scale(1); box-shadow: 0 0 0 var(--st-w) var(--st-cut), 0 0 0 calc(var(--st-w) + var(--st-o)) var(--st-line), var(--st-d) var(--st-d) 0 calc(var(--st-w) + var(--st-o)) var(--st-shadow); }
}
.in-stamp.is-in, .loud[data-in] .loud__stamp { animation: st-press 520ms cubic-bezier(0.3, 0.7, 0.2, 1) both; }
```
Entrance wiring for web-dev (scroll trigger): add `is-in` to each `.in-stamp` from the existing IntersectionObserver when it enters the viewport (one-shot). Before that, hide with `.js .in-stamp:not(.is-in) { opacity: 0; }` (so no-JS and motion-off stay visible; also add `.in-motion-off .in-stamp, html:not(.js) .in-stamp { opacity: 1; animation: none; }` and the same inside `@media (prefers-reduced-motion: reduce)`). The animation keeps the tilt via `var(--tilt)` and ends on the resting shadow. 520 ms; peel-and-press = lifted scale 1.16 with a 12 px shadow, press to 0.96 with a 1 px shadow, snap to 1.03, rest at 4 px. For `.loud__stamp` the animation is already gated by `.loud[data-in]`.

### 3. `src/styles/loud.css`
- Replace line 20 (`.loud__stamp {...}`) with:
```css
.loud__stamp { display: inline-block; padding: 12px 24px; font: 500 28px/1 var(--font-mono); letter-spacing: 0.12em; opacity: 0; }
```
(all sizing/ring variables now come from the shared block in bundle.css; load order must keep bundle.css before loud.css, as today.)
- Replace line 21 with: `.loud[data-in] .loud__stamp { animation: st-press 560ms cubic-bezier(0.3, 0.7, 0.2, 1) 2100ms both; }` (`both` keeps it hidden by the `from` keyframe until the delay ends).
- Delete the whole `@keyframes loud-stick {...}` block and its comment (lines 22-28 area).
- Lines 36, 37, 39, 40, 43, 44 (final states `transform: rotate(-8deg) !important`) stay as they are; they still produce the resting tilt. Add `box-shadow` is untouched there, so the rest shadow shows with motion off.
- Note `margin-top: 40px` moved into the shared block (`margin: 40px 17px 17px 11px` for `.loud__stamp`); it replaces the old `margin-top: 40px`.

### 4. `src/styles/site.css`
- Line 279 `.docstack .in-stamp { position: absolute; z-index: 2; }` stays.
- Line 315 stays (phone offsets). Because the die-cut ring is 7 px wide, `left/right: -8px` puts the outline about 15 px outside the docstack; the mock at 390 px has no horizontal scroll with a 22 px page gutter, so it fits. web-dev: confirm `scrollWidth == 390` on `/free-read/`.
- `src/styles/bundle.css` `.in-band__stamps`: change `gap: 12px` to `gap: 18px` (ring + shadow occupy about 11 px per sticker).

### 5. `src/styles/fixes.css:83`
`.in-stamp small { opacity: 1; }` can stay (redundant).

No markup changes; no JS besides the observer line above.

## Checks
Contrast computed (WCAG formula): see Text above. Touch targets: stickers are not interactive. Overflow: scrollWidth 390 and 1440 verified in Chromium for the mock. Nothing is clipped by `filter` any more; the only clip risk is an ancestor with `overflow: hidden` (`.in-band` has it; stamps sit 64 px from the edge, fine).
