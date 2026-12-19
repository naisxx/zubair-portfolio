# Rebrand QA verdict: PASS (retest of f4af270 after D1 fix; first run on 748958a was FAIL)

Commit under test: 748958a (vs b743f41). Date 2026-12-19. Build and preview run from this repo; nothing pushed or deployed.
Preview processes I started were stopped at the end. Old build for comparison was made from `git archive b743f41` in the scratchpad (not in the repo).

## Checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | `npm run build` + check-build | PASS | logs/build.txt (24 pages, "case studies OK"; only the known example.com placeholder warning) |
| 2 | `qa/links.mjs` | PASS | logs/links.txt (every internal link 200, anchors resolve, only documented "#" placeholders) |
| 3 | Term grep (dist text, meta, JSON-LD) + src/public/functions grep | PASS | logs/term-grep.txt (raw), logs/term-narrow.txt (deduped). Every remaining hit is in a justified category (see below). Nothing speaks as we/our/team/studio/founder. |
| 4 | JSON-LD on all 24 pages | PASS | qa/rebrand/jsonld-check.mjs, logs/jsonld.txt: parses; one Person "Zubair Noor", jobTitle "Senior software architect"; no Organization/worksFor/founder; no dangling @id; Service provider, WebSite publisher, Article author and publisher are the Person; FAQPage text equals visible FAQ on all 6 FAQ pages. Note: the redirect stub /case-studies/leisure-booking/ has no JSON-LD (by design). |
| 5 | Layout 360/390/768/1440, light/dark, all pages | PASS after fix (first run FAIL, D1) | logs/layout.txt, logs/header-sweep.txt, shots/. 360, 390 and 1440: no overflow, wordmark never truncated/wrapped, no collision with the menu button. **768: wordmark wraps to two lines on every page** (see D1). |
| 6 | Phone menu open / close button / Escape | PASS | logs/menu.txt, shots/menu-open-*.png (360 and 390, both themes; wordmark "Zubair Noor" on one line, clear of the close button; focus returns to the menu button) |
| 7 | Home hero animation, reduced motion, motion off, H1 SR text | PASS | logs/hero.txt, shots/hero-*-mid1/mid2/mid3/final/reduced/motionoff.png (390 and 1440, light and dark), sheets: shots/sheet-hero-*.png. Strike, "take over" insert, underline, circle, ticks and margin notes play; reduced and motion-off show the final state. Accessible name of the H1 is exactly "I take over the legacy and AI-built codebases other teams left behind." |
| 8 | Numbers unchanged vs b743f41 | PASS | qa/rebrand/numbers.py, logs/numbers.txt: 1,023 numeric tokens (prices, digits+units, metrics) compared per page in rendered text, meta and JSON-LD: 0 differences. `git diff` of case studies shows only wording ("Our founder" to "I", "our" to "my", seo_title suffix). |
| 9 | Free-read form unchanged | PASS | logs/check-free.txt (all PASS, exit 0). Same run against the old build: logs/check-free-old-baseline.txt, identical behaviour, only wording differs ("Please tell us your name." to "Please tell me your name."). Manual: JS invalid (all 10 messages render, shots/form-invalid-js.png), no-JS invalid (error page renders, shots/form-invalid-nojs.png), JS valid (thanks state), no-JS valid (thanks page). No assertion in qa/check-free.mjs quoted old brand wording, so I did not edit it. Side effect: running it rewrites tracked qa/free/thanks-js.png and thanks-nojs.png; I restored them with git checkout. Note the API rate limit (6/min) makes back-to-back runs return "Too many requests"; that is existing behaviour. |
| 10 | Reads as one person talking | PASS (with nits) | qa/rebrand/text/*.txt (rendered text of every page). No "I am working together", "my founder" or similar. Nits below. |
| 11 | favicon, og:site_name, titles | PASS | shots/favicon-new.png (a Z, same rounded square, caret bar and font as the old I; old at shots/favicon-old.png). logs/titles.txt: og:site_name "Zubair Noor" on all 24 pages; every title ends "| Zubair Noor" except About ("About Zubair Noor, senior software architect", deliberate). Server-rendered error page title also "... · Zubair Noor". |

## Defects

### D1 (Medium, blocks PASS): header wordmark wraps at tablet widths 768 to about 980 px
- Where: `src/styles/bundle.css:31`, `.in-wordmark { ... display: inline-flex; align-items: baseline; gap: 2px; }` inside the grid header at `bundle.css:30` (`grid-template-columns: auto 1fr auto`).
- Reproduce: open any page at 768, 800, 860, 900 or 960 px wide (light or dark). "Zubair Noor" breaks onto two lines ("Zubair / Noor", box 79x52 px at 768-900, 107x52 at 960). At 1000 px and up, and at 700 px and below (phone header), it is on one line (133x26). Evidence: shots/header-768-check.png, shots/top-home-768-light.png, logs/header-sweep.txt.
- Cause: the new wordmark is about 133 px wide (the old "Inherit" was 83 px), and the header grid at that width cannot fit it plus the nav pill plus the right-hand group, so the first auto column shrinks and the text wraps.
- Suggested fix: add `white-space: nowrap` to `.in-wordmark`, and make the header fit at 701 to 999 px (for example hide the "motion: on" label, hide the "Free codebase read" label to an icon, or reduce nav gap/padding in that range, or switch to the phone menu up to 1000 px).
- Related, pre-existing (not caused by the rebrand; identical in the b743f41 baseline, logs/header-sweep-old-baseline.txt): at 768 to about 900 px the right-hand header group is clipped by the viewport edge (rightmost control ends at 908-911 px, so the "Free codebase read" button is cut off). Not counted against this change, but fixing D1 properly will touch the same rule, so it is worth fixing together. `scrollWidth` does not report it because the overflow is hidden.

## Term-grep judgement (check 3)

All hits are justified:
- Ordinary verb "inherit/inheriting" ("buy it, inherit it, or lose its team", "inheriting or losing a codebase"); CSS `inherit` and the `inherit-theme` / `inherit-motion` localStorage keys are internal identifiers (kept per brief).
- Past and client-side teams: "Lead + 3/4/5/7 engineers", "Technical consultant + 6 engineers", "7-8 engineers led on the rebuild", "other teams left behind", "the outgoing/previous/new team", "Teams I have already worked with", "Working with teams in Europe and Australia", "your team".
- FAQ questions in the client's voice: "Do we need a call?", "Do you keep our code?", "Do you need our production data?", "Do we have to rewrite our product?", "Is the assessment a guarantee that agents will work for us?", "What is an MCP server, and do we need one?", "Our vendor won't cooperate...", "Can we buy upkeep without a project with you first?", "Do we have to take the hands-on takeover after the plan?".
- "we" meaning Zubair plus the client: "We have already worked together and you want it to stay clean" (services hub), "unless we are working together" (privacy, security), "If we work together" (privacy).
- Takeover-article checklist and quotes ("Do we hold every account...", "Can we say where the money is calculated...", "Do we know what we are leaving alone", "We have the backups", "we think so", "is there anything else we should know?") and "What did we try that didn't work?" (leaving-developer checklist).
- "US" = United States ("US law firms", "A US supplier").
- "senior software architect" as his title; "architecture" as a word.
- Third party "He founded a software company..." (the SD Times critic, vibe-coding article).
- Source (src/, public/, functions/, scripts/): only internal identifiers (`studio` settings export, `.founder` / `#founder` CSS class and anchor, `in-` prefix, localStorage keys) and one code comment ("make us buffer a large body", functions/_lib/free-read-handler.ts:75). None render.

Advisory (not shipped, not blocking): `src/styles/tokens.json` still has design-token sample copy in the old voice (lines 217 "Send us your repo.", 232 "We take over the codebases other teams left behind.", 335 "We left the billing module alone...", 336 "...in the founder's voice", and `"name": "Inherit"` at line 2). It is not imported by any page or script (tokens.css is the generated output) and is not in dist. Also `src/styles/pen.css:1` and `syntax.css:2` comments say "founder's".

## Wording nits (check 10), none blocking
1. Home, hero label `~/index.md · draft 3 · reviewed by Zubair` and the margin note signature "Zubair": third person in a first-person site. Reads as a stylised file header and a signature, so fine; flagging in case you want "reviewed by me".
2. About "Working hours: Four hours ahead of CET in winter, three in summer. European hours." and "used to working European hours". The brief says not to state hours or availability. This is time-zone overlap, not availability, and I judged it acceptable; confirm.
3. Upkeep "Who it is for": "I have just cleaned up, taken over or integrated something for you, and you want it to stay that way." Grammatical, slightly stiff.
4. No-JS thanks page greets "Got it, there." when the first name is not available (existing behaviour, same in baseline).
5. Case-study cards still list "Lead + N engineers" as the project `team` and "Technical consultant + 6 engineers ... Since June 2014, continuous". Historical team facts, allowed by the brief.

## Not done
- I did not run the code-reviewer subagent; I reviewed the diff of functions/, settings, scripts, layout and components myself (only copy/identity changes, no secrets, no new inputs). No security findings.

## Evidence index (all under projects/website/qa/rebrand/)
logs/ (build, links, term-grep, term-narrow, jsonld, layout, header-sweep, header-sweep-old-baseline, hero, menu, form, check-free, check-free-old-baseline, numbers, titles), shots/ (top-*, full-home/about, footer-*, menu-open-*, hero-*, sheet-hero-*, form-invalid-*, favicon-*), text/ (rendered text of every page), scripts: layout.mjs, hero.mjs, menu.mjs, form.mjs, sweep.mjs, jsonld-check.mjs, numbers.py.

## Retest on f4af270 (D1 fix)
- Rebuilt (logs/build2.txt, exit 0) and links re-run (logs/links2.txt: OK).
- Header sweep: 8 pages x 14 widths (360 to 1440, including 700, 768 to 999, 1000, 1100) x light and dark: wordmark on one line, nothing clipped (this also removes the pre-existing clipped CTA at 768-900), no overflow, nav or menu always present. logs/hdr2.txt, shots/hdr2-*.png (qa/rebrand/hdr2.mjs).
- Full layout sweep (24 pages x 360/390/768/1440 x light/dark): NO LAYOUT ISSUES (logs/layout2.txt).
- Phone menu 12/12 PASS, JSON-LD all pass, numbers 0 differences across 1,023 tokens.
- D1: FIXED. No open defects. Remaining items are the non-blocking nits above.
