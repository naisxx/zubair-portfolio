// Usage: node qa/inh-4-shoot.mjs <before|after> <baseUrl>
// Full-page shots of the six pages at 1440/390, light/dark, into qa/inh-4/<set>/. Animations are disabled and
// reveals forced visible so a pixel diff compares layout, not animation timing.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [set, base] = process.argv.slice(2);
const pages = { home: '/', 'services-cleanup': '/services/codebase-cleanup/', 'case-index': '/case-studies/', 'case-study': '/case-studies/attractions-venue-takeover/', 'free-read': '/free-read/', 'free-read-thanks': '/free-read/thanks/' };
mkdirSync(`qa/inh-4/${set}`, { recursive: true });
const b = await chromium.launch();
for (const [name, path] of Object.entries(pages)) for (const width of [1440, 390]) for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width, height: width === 1440 ? 900 : 844 }, colorScheme: theme, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 400) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(60); }
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(600);
  await p.screenshot({ path: `qa/inh-4/${set}/${name}-${width}-${theme}.png`, fullPage: true });
  await ctx.close();
}
await b.close();
console.log('done', set);
