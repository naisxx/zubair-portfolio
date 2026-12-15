# Home: diff log (reference vs build, 1440 px, light)

Reference: `reference-screenshots/home-1-2.png`, `home-3-4.png` (4 tiles, 1440 px frames scaled to 916 px; tiles 2-4 start part-way down the page). Comparison images: `cmp-<iter>-<tile>.png` (reference left, build right). Section tops measured with `qa/tops.mjs`; tile offsets in `qa/compare.py` args.

## Iteration 1 (first build, reduced motion emulated)
- Hero "take over" and the strike on "rewrite" missing. Cause: keyframe delays (400/900 ms) still apply when durations are forced to 0 under motion-off, leaving the "from" state. Fixed in fixes.css (delays zeroed under `.in-motion-off`). Genuine bug for reduced-motion visitors.
- Header showed "motion: off" because the screenshot emulated reduced motion. Changed qa/shoot.mjs to keep motion on and scroll through the page first (matches the reference).
- Everything else in tile 1 (hero wrap "We rewrite / take over the / codebases other / teams left / behind.", commit log, CTA, marquee strip, Symptoms head, three columns) matched.

## Iteration 2
- Marquee: matches except scroll phase (animated; reference was captured mid-loop).
- Tiles 2 to 4: giant words "Services", "Process", "Takeovers", "Proof", "Founder" and their path labels were missing. Cause: the wipe-up wrapper is clipped to zero height before it plays and clipped targets never report as intersecting for IntersectionObserver. Fixed: word reveals use a rect check on scroll (src/scripts/site.ts), everything else stays IntersectionObserver.

## Iteration 3 (after the fix)
Side by side, all four tiles: no visible differences in layout, type size/weight, colour, wrapping, row heights (Services rows 258 px first-to-last in both), section heights (Services 614 vs 613, Takeovers 541 vs 541 in tile px), card tilts, code block, founder slot, band and footer.
Remaining, all intentional or capture artefacts:
1. Dark band button: label is dark ink on teal (AA fix requested in the brief); reference has light text.
2. Reference tile 4 shows the prototype pill (motion/theme/currency/replay); not shipped by instruction.
3. Marquee phase differs (animated).
4. Sub-pixel (about 1 px) offsets from tile cropping/scaling.

## Iteration 4 and 5
- 390 px: header overflowed (menu button cut off). Fixed first with a minimal rule, then replaced by the designer's phone menu spec (design/phone-menu.md): wordmark, theme toggle, "menu" pill. No horizontal overflow at 390 (checked in shoot.mjs), light and dark.
- Dark theme at 1440 and 390 reviewed for sanity: no unreadable text, band and footer unchanged.
