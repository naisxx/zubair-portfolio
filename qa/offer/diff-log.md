# Offer (/services/codebase-cleanup/): diff log

Reference: `offer-1-2.png`, `offer-3-4.png` (4 tiles). Comparison images `cmp-1-<tile>.png` (reference left, build right), tiles anchored on section hairlines (`qa/tops.mjs`, `qa/compare.py`).

## Iteration 1 (first build)
Compared all four tiles at 1440 light: hero (crumbs, label, h1 wrap in 4 lines, sub, buttons, shrink bar at 0.62, facts strip), who/deliverables/how-it-works lists, pricing table and note, currency switch, proof cards, limits, FAQ (first open, six rows), end band and footer. No visible layout, size, weight, colour or wrapping differences; section heights agree to 1 px.
Remaining, intentional or capture artefacts:
1. Prototype pill in reference tile 4 is not shipped.
2. Dark band button label is dark ink on teal (AA fix); reference light.
3. 1 px offsets from crop scaling.
390 px light/dark: no horizontal overflow, table wraps cleanly, dark theme readable.

## Behaviour checks (qa/check-offer.mjs)
- No JS: FAQ renders, first item open, `<details name="faq">` is exclusive and toggles natively, reveals visible, shrink bar at final 0.62.
- AUD: table A$5,800 / A$9,900 / A$13,200, facts strip A$5,800, column header "A$ AUD", note switches, header and footer switches follow; FAQ upkeep answer A$850 a month (500 x 1.65 = 825, rounded to 50).
