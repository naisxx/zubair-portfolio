# INH-18 fix 4 - sticker / badge style for the stamp

Mock: `mock.html` (open it directly; fonts load from `src/styles/fonts`). Screenshots: `mock-1440.png`, `mock-390.png` (both options, on the teal band, a light page and a dark page).

**Recommendation: Option A (die-cut vinyl sticker).** It keeps the existing mint + dark-ink identity of the band stamp, the cream outline reads as a real die-cut sticker on dark pages, the sheen and grain give it a vinyl feel without noise. Option B (stitched badge) is a valid alternative but turns the stamp dark, which makes it heavier than the page it sits on.
Peeled corner: rejected. A real peel needs to cut the corner out of the shape, which needs a clip, and a clip also cuts the drop shadow; it would also need to know the page colour behind it.

## 1. Where the stamp style is used (grep of `src\`)

Shared class `.in-stamp` (defined `src/styles/bundle.css:112-113`, caption fix `fixes.css:83`, positioning `site.css:279, 282`):

| File | Line | Markup | Context |
|---|---|---|---|
| `components/Footer.astro` | 16 | `in-stamp` x2 (Read-only, Under NDA), tilt -4 / 3 | dark footer band (every page with the band) |
| `pages/free-read/index.astro` | 51 | `Read-only<small>access only</small>`, tilt -8, absolute (`left:-36px; bottom:-18px`) | hero docstack |
| `pages/free-read/index.astro` | 52 | `Under NDA`, tilt 6, absolute (`right:-16px; top:-18px`) | hero docstack |
| `pages/free-read/index.astro` | 78 | `No prod data<small>ever</small>`, tilt -3 | access section, inline |
| `pages/free-read/index.astro` | 141 | `Read-only<small>access only</small>`, tilt -4 | `.fr-side` sidebar |
| `pages/free-read/index.astro` | 143 | `Under NDA<small>ours or yours</small>`, tilt 3 | `.fr-side` sidebar |

Own class `.loud__stamp` (`styles/loud.css:20-22, 30-38`): `components/LoudBand.astro:16` (`READ-ONLY`, teal band on Home).

Similar but NOT sharing the style: `.tag` (`site.css:262-263`, used in `pages/case-studies/[slug].astro:40`). It is a quiet pill label on tinted paper, not a stamp. Recommend leaving it as is; making it a sticker would compete with the case-study headline.

No other stamp/badge classes exist in `src\`.

## 2. CSS to paste (Option A)

### 2a. `src/styles/bundle.css`: replace the two `.in-stamp` rules (lines 112-113) with

```css
/* ---------- Stamp: die-cut vinyl sticker (shared by .in-stamp and .loud__stamp) ---------- */
.in-stamp, .loud__stamp {
  --st-body: #5CD6B2; --st-ink: #06261F; --st-cut: #F4F2EC; --st-w: 4px; --st-r: 14px;
  position: relative; box-sizing: border-box;
  border: var(--st-w) solid var(--st-cut); border-radius: var(--st-r);
  background:
    linear-gradient(112deg, rgba(255,255,255,0) 0 30%, rgba(255,255,255,.34) 36% 41%, rgba(255,255,255,0) 47% 100%),
    linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,0) 48%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .02 0 0 0 0 .15 0 0 0 0 .12 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='96' height='96' filter='url(%23n)'/%3E%3C/svg%3E"),
    var(--st-body);
  background-clip: padding-box;
  color: var(--st-ink); outline: 0;
  box-shadow: 0 0 0 1px rgba(6,38,31,.30), inset 0 0 0 1px rgba(6,38,31,.34), inset 0 -3px 0 rgba(6,38,31,.10);
  filter: drop-shadow(0 1px 1px rgba(0,0,0,.28)) drop-shadow(0 9px 10px rgba(0,0,0,.30));
}
.in-stamp { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 9px 14px; font: 500 13px/1.1 var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; transform: rotate(var(--tilt, -4deg)); }
.in-stamp small { font-size: 10px; letter-spacing: 0.04em; text-transform: none; opacity: 1; }
```

Fixed colours on purpose (no theme tokens): the sticker is the same object in light and dark, like the teal band. Note: `.in-stamp` no longer uses `var(--accent)` or `outline`.

### 2b. `src/styles/loud.css`: replace line 20 (`.loud__stamp {...}`) with

```css
.loud__stamp { --st-w: 7px; --st-r: 22px; display: inline-block; margin-top: 40px; padding: 12px 24px; font: 500 28px/1 var(--font-mono); letter-spacing: 0.12em; opacity: 0; transform: rotate(-8deg) scale(2.4); }
```

Keep lines 21-22 (the `loud-slam` animation, 380 ms at 2100 ms), and the final-state rules at 30-38 unchanged: they only touch `transform`, `opacity`, `animation`, so they still give `rotate(-8deg)` with motion off, JS off and reduced motion. The padding is 2px smaller each side than before because the border grew from 3px to 7px, so the overall size is about the same.

### 2c. `src/styles/site.css`: line 279

Change `.docstack .in-stamp { position: absolute; z-index: 2; background: var(--paper); }` to `.docstack .in-stamp { position: absolute; z-index: 2; }`. The `background: var(--paper)` would otherwise wipe out the sticker body (it has higher specificity). `position: absolute` still wins over the base `position: relative`.

`fixes.css:83` (`.in-stamp small { opacity: 1; }`) can stay; it is now redundant.

No markup changes. No JS.

## 3. Option B (alternative), paste after the shared block

```css
.in-stamp--badge, .loud__stamp--badge { /* add the modifier class next to in-stamp / loud__stamp */
  --st-body: #06261F; --st-ink: #5CD6B2;
  background:
    linear-gradient(112deg, rgba(255,255,255,0) 0 30%, rgba(255,255,255,.10) 36% 41%, rgba(255,255,255,0) 47% 100%),
    linear-gradient(180deg, rgba(255,255,255,.08), rgba(255,255,255,0) 48%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='96' height='96' filter='url(%23n)'/%3E%3C/svg%3E"),
    var(--st-body);
  background-clip: padding-box;
  box-shadow: 0 0 0 1px rgba(6,38,31,.45), inset 0 0 0 1px rgba(92,214,178,.25);
}
.in-stamp--badge::before, .loud__stamp--badge::before { content: ""; position: absolute; inset: 3px; border: 1.5px dashed rgba(92,214,178,.85); border-radius: calc(var(--st-r) - 6px); pointer-events: none; }
.loud__stamp--badge::before { inset: 5px; border-width: 2px; }
.in-stamp--badge { padding: 11px 17px; } .loud__stamp--badge { padding: 15px 28px; }
```
(The mock uses a `.opt-b` wrapper with the same declarations; the modifier-class form above needs markup changes on 7 elements.)

## 4. Checks

- Contrast (text vs body, computed): Option A nominal 8.98:1, worst case under the darkest grain 6.75:1. Option B nominal 8.98:1, worst case under the lightest sheen+grain 5.66:1. All above 4.5:1. The `small` caption (10px) is at full opacity.
- Cream outline vs dark page 16.7:1; on the light page the outline equals the page colour on purpose, so the 1px dark hairline (`box-shadow` 0 0 0 1px) and the drop shadow define the edge.
- Teal band stays teal: stamp colours are fixed hex, no theme tokens.
- 390px: mock `scrollWidth` = 390 at both widths, nothing clipped; the band stamp is about 250px wide. The slam-in at scale 2.4 is clipped by `.loud__panel { overflow: hidden }` for a moment, as before.
- Cost: the SVG grain data-URI is about 0.5 KB, used once per rule (the CSS is about 1.6 KB in total). Pure CSS, no JS. `filter: drop-shadow` on a transform-animated element is fine for one stamp.
- Touch targets: not interactive, N/A.
- No real brand imitated: generic die-cut sticker, existing site colours.

## 5. For web-dev to verify (not done by me, no site files edited)

- `free-read/index.astro:51` docstack stamp uses `left:-36px` and below 1024px `.docstack` has `margin:0`; the cream outline adds 2px more overhang than before. Check at 390px that it does not cause horizontal scroll (the mock cannot show this layout).
- Footer stamps sit in the dark footer (`data-theme="dark"` on `.foot`); the expected look is the dark-page row in the mock.
