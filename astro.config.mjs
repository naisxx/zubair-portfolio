import { defineConfig } from 'astro/config';

// Pure static output (dist/), hostable on Cloudflare Pages, Netlify or Vercel. The only server-side piece is the
// free-read endpoint in functions/ (see functions/README.md). public/_redirects mirrors the redirect below for hosts
// that support it; Astro also emits a meta-refresh page at the old URL.
export default defineConfig({
  output: 'static',
  redirects: { '/case-studies/leisure-booking': '/case-studies/leisure-membership-modernisation/' },
  site: process.env.SITE_URL || 'https://example.com', // PLACEHOLDER domain: set SITE_URL (or edit) before launch; scripts/check-build.mjs flags it
  build: { inlineStylesheets: 'auto' },
});
