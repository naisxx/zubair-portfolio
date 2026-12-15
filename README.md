# Inherit website

Astro 5+ (marketing pages prerendered, server routes under `src/pages/api`), `@astrojs/node` standalone adapter for local running (swap for a host adapter later). Client JS is about 5 KB raw.

```
npm install
npm run dev                      # http://localhost:4321
npm run build
PORT=4321 HOST=127.0.0.1 node dist/server/entry.mjs     # serve the production build
npx playwright install chromium  # once, for QA
node qa/shoot.mjs home 1         # screenshots into qa/home/ (needs the server running)
python qa/compare.py 1 0 1695 3405 5114   # side-by-side vs reference tiles
node qa/check.mjs                # behaviour checks (no-JS, currency, theme, motion, menu, JS size)
```

- Prices and AUD rate: `src/settings.ts` (single source).
- Design CSS (`tokens.css`, `bundle.css`, `site.css`, `menu.css`) is as delivered; production additions are in `src/styles/fixes.css`.
- Placeholders: `PLACEHOLDERS.md`.
