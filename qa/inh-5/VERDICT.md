# QA verdict INH-3 / INH-4 / INH-5 (2026-12-16)

**FAIL** (release-blocking content defects; engineering mechanics are green)

Preview used: own instance on :4399 (port 4321 was already occupied by a process I did not start; left alone).

## Evidence (seen run)
- `npm run build`: clean, static only (`dist/` has no `server/`, no `src/pages/api`, `output: 'static'`, no adapter). check-build OK.
- INH-3 injection: set `region: "[Region]"` in ai-agents study -> build exit 1 ("bracket text ["[Region]"]"); `git checkout` revert -> build OK; git clean (only qa/ additions).
- Index sub-line matches the required text; 5 cards, AI integration chip, related link from /services/ai-integration/; ADB mention retained ("Asian Development Bank-financed education programme", public-sector page).
- INH-4: qa/check-free.mjs all PASS (no-JS: 422 page, 303 -> /free-read/thanks/?n=Grace; JS: validation, sending, thank-you; CR/LF stripped). `/case-studies/leisure-booking` -> 301 (preview, from `_redirects`) and meta-refresh page exists. functions/README.md present.
- Existing suites green: check, check-offer, check-cases, check-vt, links (18 pages, all internal links 200, anchors resolve, no undocumented `#`).
- Prices (EUR then AUD toggle, header button): takeover EUR 3,000-6,000 / 4,000-8,000 per month -> A$5,000-9,900 / 6,600-13,200; AI EUR 2,500-4,000 / 8,000-20,000 -> A$4,100-6,600 / 13,200-33,000; upkeep EUR 500-1,500 -> A$850-2,500. All match roadmap; sourced from settings.ts via Price components. Zero console errors.
- Lighthouse 13.8.0 accessibility = 100 on all 8 new pages, case index, AI case study, free-read (JSON in qa/inh-5/lh/).
- JS per page ~5.8 KB (perf-seo-checker) and 10 KB raw total in check.mjs: far below 50 KB.
- No-JS: no hidden text on the 8 pages + 2 case pages. No horizontal overflow at 390 or 1440, theme applied correctly, in both themes. Tab order sane, focus ring present on all of first 14 stops. check.mjs confirms reduced motion handling.
- No employer names in dist (grep + check-build list).
- Screenshots re-shot, light+dark at 1440 and 390 for 8 pages + case index + AI case: `qa/inh-5/<name>-<w>-<theme>.png` (script `qa/inh-5-verify.mjs`). The older un-suffixed `*-1440.png/-390.png` files are light-only and superseded (not deleted).
- code-reviewer (diff d55ecb5^..HEAD) and perf-seo-checker both ran; findings merged below. Reviewer read code only; I verified the thanks-page claim and noindex claim myself.

## Defects, by severity
**High**
1. `src/pages/free-read/thanks.astro:20`: "A confirmation and our standard NDA are on their way to your inbox" and "within one working day" are false today: handler stores/sends nothing (TODO INH-1), NDA text does not exist. Also renders literal `[Founder first name]`. Invented promise (CLAUDE.md s4). Terms say "normally within 5 working days": contradiction.
2. Draft legal pages indexable: `/legal /privacy /terms /security` have no noindex (0 matches in dist). Bracket placeholders (`[Legal entity name]`, `[retention period...]`, `[Governing law...]`, `[NDA term]`) are visible; draft banner is present. Fine for review, must not go live indexed.
3. `ai-agents-data-software.md` (+ index card): "B2B software company with an established data product", "Our founder designed and led the work", "in production today", "Lead + 3 engineers", "30% less time ... sample of users". PLACEHOLDERS.md records Musayyib confirmed the numbers and "written permission granted" but not whose, nor that it is not the current employer's work/product (roadmap forbids overlap; founder background is data quality). Needs one explicit written confirmation from Musayyib (not employer-related, 30% really measured, team make-up) or set `draft: true`. Also `published_date: 2027-01-07` is in the future.

**Medium**
4. Legal overreach: security page promises deletion "within 30 days of the read" while privacy says retention is `[placeholder]` (contradiction; nothing stored yet); "Nothing is copied to personal devices" and "No client code goes into third-party AI tools without written consent" are unenforced operational promises; terms "We take a limited number each month" is unsourced; terms "case studies ... describe real work" and "anonymised and rounded" conflicts with index "results are real". Warranty (2 weeks) and liability cap match roadmap.
5. `functions/_lib/free-read-handler.ts:~68`: rate-limit key trusts first `x-forwarded-for` hop when no platform IP (spoofable; Vercel snippet passes none); in-memory map can grow past cap under many fake IPs (cleanup only >1000 entries and only expired). Production must use edge rate limiting (README says so).
6. Handler `encodeURIComponent(first)` after `.slice(0,60)` can throw URIError on a split surrogate pair (reviewer finding; I could not reproduce with a quick payload, so unverified) -> would be a 500 rather than 303.
7. All pages: dead `href="#"` for voice-call, GitHub, Clutch, LinkedIn, email (documented placeholders, links.mjs passes) and footer `hello@[domain]`, `[Legal entity name]`; no sitemap; no og:image. Launch blockers, not INH-5 defects.

**Low**
8. Meta descriptions hard-code prices (takeover, ai-integration, upkeep, cleanup): will not follow settings.ts.
9. Front matter `placeholders:` list in AI study still lists "confirmed" fields (required by INH-3 brief to keep, but confusing).
10. preview.mjs: `startsWith(ROOT)` guard (use ROOT+sep), malformed `%` -> 500, body >1 MB truncated not rejected. Body size checked after buffering in handler.
11. Header button names (aria): theme toggle name concatenates both labels per perf-seo-checker; Lighthouse still 100. `/writing/` empty page indexable.
12. Handler: `type.includes('json')` plus Accept header edge case. No CSP.

## Not done
Full 100% axe-in-dark-mode run (Lighthouse run in default light theme only); real Origin/CSRF test from a browser; spot re-diff of INH-4 pages (the INH-4 diff.md reports 0 differing pixels for 24 screenshots; I trusted it plus the green suites and my fresh light/dark shots showing no layout regressions).

---
## Re-verify after "INH-5 QA fixes" (97bb0b3), 2026-12-16

**PASS** (no unfixed High/Medium defects apart from item 3, which is Musayyib's decision and stays a flagged open item)

Preview: own instance on :4398 (port 4321 still held by a process I did not start; I stopped only mine).

### Defects
| # | Result | Evidence |
|---|---|---|
| 1 thanks page invented promise | FIXED | thanks.astro and free-read page now say "We will reply by personal email ... No confirmation email is sent automatically"; no `[Founder first name]`; grep of dist for "within one working day", "on their way", "5 working days", "30 days": 0 hits. Footer band and home step also dropped "5 working days". |
| 2 legal pages indexable | FIXED | dist `<meta name="robots" content="noindex,follow">` on privacy, terms, security, legal, writing; thanks has `noindex, nofollow`. Drafts' placeholders still visible by design. |
| 3 AI-agents study | OPEN (flagged, not required) | Musayyib's confirmed decision. Still wants his one-line written confirmation (not employer work, 30% measured, team make-up) and `published_date` 2027-01-07 is future. |
| 4 legal overreach | FIXED | Security/free-read FAQ no longer promise 30-day deletion or "nothing copied to personal devices"; retention now `[retention period to confirm]` placeholder consistent with privacy; AI-tool promise softened with placeholder; "limited number each month" removed from terms; terms case-study wording aligned with index. |
| 5 x-forwarded-for rate limit | FIXED | Handler uses only `opts.ip`; cap with oldest-first eviction (MAX_TRACKED 1000); README documents shared bucket if no ip passed. Code read, not load-tested. |
| 6 surrogate URIError | FIXED | Lone surrogates stripped + try/catch. Live test: name = 59 x "A" + emoji (split at slice 60) -> 303 `/free-read/thanks/?n=AAAA...`, no 500. |
| 8 hard-coded prices in meta | FIXED | Descriptions on takeover, ai-integration, upkeep, cleanup now built from settings.ts (`fmt.eur(prices.*)`). |
| 10 preview.mjs | FIXED | `ROOT + sep` guard; `/%E0%A4%A` -> 400; 1.1 MB body -> 413. Handler also streams with a hard byte limit. |
| 11 header aria name / writing noindex | PARTLY | /writing/ is noindex while empty (fixed). Theme-toggle accessible-name concatenation not touched in this commit; Low, Lighthouse a11y still 100. Does not affect verdict. |
| 7, 9, 12 | Known placeholders / Low, unchanged | `href="#"` placeholders (links.mjs documents them), `hello@[domain]`, `[Legal entity name]`, no sitemap/og:image, `example.com` site warning in check-build, no CSP. Launch blockers, not INH-5 defects. |

### Re-run (all seen run, all green)
- `npm run build`: 18 pages, check-build OK (only the example.com warning).
- links.mjs: 18 pages crawled, all internal links 200, anchors resolve, no undocumented `#`.
- check-free.mjs: all PASS (JS and no-JS flow, CR/LF, % first name, same-origin POST 200, thanks static).
- check.mjs, check-cases.mjs (console errors none), check-offer.mjs, check-vt.mjs: green, no errors.
- Lighthouse 13.x accessibility = 100 on thanks, privacy, terms, security, legal, writing (JSON in qa/inh-5/lh2/).
- No employer names in dist (grep gladstone/centaman/bec legal/aqm: 0).
- Screenshots, light and dark at 1440 and 390: `qa/inh-5/rv-thanks-<w>-<theme>.png`, `qa/inh-5/rv-free-read-<w>-<theme>.png` (script `qa/inh-5-reverify-shoot.mjs`). Zero horizontal overflow, theme applied correctly in all 8; I viewed thanks 390 dark (copy correct, layout clean).

### Remaining open items
Item 3 (AI-agents study confirmation), item 11 aria name (Low), the launch placeholders above, and `[retention period to confirm]`, `[AI tool policy to confirm]`, `[turnaround to confirm]` which must be filled before the legal pages are un-noindexed.
