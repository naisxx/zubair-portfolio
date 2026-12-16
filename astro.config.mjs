import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Marketing pages are prerendered (static HTML); server routes (src/pages/api/*) set `prerender = false`.
// The adapter is only for running locally / self-hosting; swap it for a host adapter later.
export default defineConfig({
  output: 'static',
  redirects: { '/case-studies/leisure-booking': '/case-studies/leisure-membership-modernisation/' },
  adapter: node({ mode: 'standalone' }),
  security: { checkOrigin: true },
  site: process.env.SITE_URL || 'https://example.com', // PLACEHOLDER domain: set SITE_URL (or edit) before launch; scripts/check-build.mjs flags it
  build: { inlineStylesheets: 'auto' },
});
