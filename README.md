# Zubair Noor's website

The personal site of Zubair Noor, senior software architect (rebrand from the Inherit studio, 2026-12-19; see ops/rebrand-brief.md). Folder, class (`in-`) and package names keep the old working name on purpose.

Astro, pure static output (`dist/` is HTML and assets only; no adapter, no server runtime). Hostable on Cloudflare Pages, Netlify or Vercel. Client JS is under 5 KB raw.
The one server-side piece, the free-read form endpoint, is a serverless function kept in `functions/` (see `functions/README.md`).

```
npm install
npm run dev                      # http://localhost:4321 (dev server; /api/free-read is not served here, use preview)
npm run build                    # static build into dist/, then scripts/check-build.mjs (STRICT=1 fails on the placeholder domain)
npm run preview                  # serves dist/ at http://127.0.0.1:4321 (PORT=, HOST= to change) AND handles POST /api/free-read
                                 # through the same handler as the function, so the no-JS form post and the JS flow both work locally
npx playwright install chromium  # once, for QA
node qa/shoot.mjs home 1 / http://127.0.0.1:4321   # screenshots into qa/home/ (needs the preview server running)
python qa/compare.py 1 0 1695 3405 5114   # side-by-side vs reference tiles
BASE=http://127.0.0.1:4321 node qa/check.mjs   # behaviour checks (no-JS, theme, motion, menu, JS size)
```

## Deploy

1. Build command `npm run build` (set `SITE_URL=https://your-domain` and `STRICT=1` for production), output directory `dist`.
2. `public/_redirects` (Cloudflare Pages / Netlify) redirects `/case-studies/leisure-booking` to the leisure-membership-modernisation study (301);
   Astro also emits a meta-refresh page at the old URL for hosts that ignore `_redirects`. `public/_headers` sets basic security and cache headers.
   On Vercel translate both into `vercel.json`.
3. Wire the form endpoint: Cloudflare Pages picks up `functions/api/free-read.ts` automatically; Netlify and Vercel need a 5-line adapter
   (copy-paste snippets in `functions/README.md`). Until it is wired, the form's `POST /api/free-read` returns 404/405 on the live site.
   The endpoint stores and sends nothing yet (`TODO(INH-1)`).

- Prices (EUR only): `src/settings.ts` (single source). There is no currency switch.
- Design CSS (`tokens.css`, `bundle.css`, `site.css`, `menu.css`) is as delivered; production additions are in `src/styles/fixes.css`.
- Placeholders: `PLACEHOLDERS.md`.

Pages: `/`, `/services/codebase-cleanup/`, `/services/codebase-takeover/`, `/services/ai-integration/` (agent-readiness assessment is its `#agent-readiness` section), `/services/upkeep/` (offer pages list their related case studies via `related_offer`; component `OfferCases`), `/writing/` (index of the `writing` collection in `src/content/writing/*.md`, empty for now; `/writing/<slug>/` is built per post), `/privacy/`, `/terms/`, `/security/` (`#nda`), `/legal/` (all four are drafts, marked "Draft — pending review"), `/case-studies/` (index, filter chips), `/case-studies/<slug>/` (one route driven by the `case-studies` content collection in `src/content/case-studies/*.md`; `draft: true` studies (none at present) are never built; `/case-studies/leisure-booking` redirects to the leisure-membership-modernisation study), `/free-read/` and `/free-read/thanks/` (both prerendered; the thanks page fills the first name from an optional `?n=` query string client-side, default "there"), `POST /api/free-read` (serverless function in `functions/`, not part of `dist/`).
QA scripts (preview server must be running; set BASE=http://127.0.0.1:PORT): `qa/check.mjs` (home), `qa/check-offer.mjs`, `qa/check-vt.mjs`, `qa/check-free.mjs`, `qa/links.mjs` (crawls from `/`; fails on a non-200 internal link, a missing #anchor, or a bare `#` link without a known `data-placeholder`). INH-5 screenshots: `qa/inh-5/` (`node qa/inh-5-shoot.mjs`).
Per-page screenshots, comparison images and diff logs: `qa/<page>/`.
INH-4 before/after screenshots and pixel diff (zero differing pixels): `qa/inh-4/` (`diff.md`; scripts `qa/inh-4-shoot.mjs`, `qa/inh-4-diff.mjs`).
