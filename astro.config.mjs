import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Marketing pages are prerendered (static HTML); server routes (src/pages/api/*) set `prerender = false`.
// The adapter is only for running locally / self-hosting; swap it for a host adapter later.
export default defineConfig({
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  site: 'https://example.com', // TODO: real domain
  build: { inlineStylesheets: 'auto' },
});
