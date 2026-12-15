# Free read (/free-read/): diff log

Reference: right half of `case-study-3_free-read-1.png` (hero, what you get, what we need), `free-read-2-3.png` (form; next steps, questions, footer). Comparison images `cmp-<iter>-<tile>.png`.

## Iteration 1
- Hero, what-you-get, what-we-need: match. Only difference: `[company]`, `[Founder name]` and the form-footer `[Founder first name]` were highlighted grey in our build but are plain text in the reference. Fixed: same plain styling as the design (they stay in PLACEHOLDERS.md).
- Form: our fields were 8 px tighter per row than the reference. Cause: the design renders every field's help line even when empty (a 0 px element plus the 8 px grid gap), while site.css hides `:empty` help spans, and ours were truly empty. Fixed by rendering a single space (server and client), so rows now line up to the pixel (Role row 336/336, chips row 475/475, textarea 545/545, submit 1129/1129 in tile px).
- Page end: reference has no end band on this page (the conversion page ends in the footer with an 8 px spacer). Added a `band` prop to the layout/footer and turned it off here and on the thanks page.

## Iteration 2 and 3
Tiles re-compared after the fixes: no visible differences at 1440 light. Footer shows the extra "About" link (no-JS menu fallback) and no prototype pill. 390 px light/dark: form stacks to one column, chips wrap, no horizontal overflow.

## Behaviour (qa/check-free.mjs)
- JS: empty submit shows "9 fields need a look." with per-field messages; free-mail rejected with "Please use your work email so we can verify the company."; counters update; choosing Australia sets AUD (site-wide) and shows the note; submit shows the "Sending…" state, POSTs JSON to /api/free-read (200), then shows the thank-you state with the first name.
- No JS: native POST; invalid -> 303 to /free-read/#form with the values kept and server-rendered messages (cookie, 5 minutes, HttpOnly); valid -> 303 to /free-read/thanks/ ("Got it, Grace.").
- Raw POST with missing fields returns 303 to /free-read/#form.
