// Usage: node qa/shoot.mjs <page> <iter> [path] [baseUrl]
// Full-page screenshots at 1440 and 390, light and dark, into qa/<page>/iter-<n>-<width>-<theme>.png.
// Motion stays on (like the reference); the page is scrolled through so every reveal has played, then returned to top.
// Pass REDUCED=1 to emulate prefers-reduced-motion instead.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [page = 'home', iter = '1', path = '/', base = 'http://localhost:4321'] = process.argv.slice(2);
const dir = new URL(`./${page}/`, import.meta.url);
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
for (const width of [1440, 390]) for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width, height: width === 1440 ? 900 : 844 }, colorScheme: theme, deviceScaleFactor: 1, reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 300) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(120); }
  await p.waitForTimeout(1800);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(500);
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  if (sw > width) console.log(`WARN horizontal overflow at ${width}/${theme}: scrollWidth ${sw}`);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log(`${width} ${theme} height ${h}`);
  await p.screenshot({ path: new URL(`iter-${iter}-${width}-${theme}.png`, dir).pathname.replace(/^\/([A-Za-z]:)/, '$1'), fullPage: true });
  await ctx.close();
}
await browser.close();
