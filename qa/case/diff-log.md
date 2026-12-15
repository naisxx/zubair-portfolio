# Case study (/case-studies/leisure-booking/): diff log

Reference: `case-study-1-2.png` (tiles 1 and 2) and the left half of `case-study-3_free-read-1.png` (tile 3). Comparison images `cmp-1-<tile>.png`.

## Iteration 1
Compared all three tiles at 1440 light: header block (crumbs, tag, 4-line h1, six-item facts strip), situation with margin note, first 30 days, decision cards, Results word and three metrics, takeaway block, related cards, band, footer. No visible differences in layout, size, weight, colour or wrapping; section heights agree to 1 px.
Remaining:
1. Footer proof column has an extra "About" link (needed by design/phone-menu.md for the no-JS menu); footer is 26 px taller than the reference.
2. Prototype pill in the reference is not shipped; dark band button label is dark ink on teal (AA fix).
3. Reference wordmark caret is mid-blink and the scroll progress bar is at 0 in our capture; both are animation state.
390 px light/dark: no horizontal overflow.

## Behaviour (qa/check-vt.mjs)
Real navigation Home -> case page runs a native view transition (pagereveal reports viewTransition) with the card named `case-leisure` and the case header carrying the same name; back navigation transitions too.
