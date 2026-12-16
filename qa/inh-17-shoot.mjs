// INH-17: per-step screenshots of Home (or any path) at 1440 and 390.
// Usage: node qa/inh-17-shoot.mjs <step> [path] [waitMs]
// Writes qa/inh-17/step-<n>/<name>-<w>.png: "top" (viewport after the hero sequence), "full" (full page after scrolling through).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [step = '1', rawPath = '/', wait = '7000'] = process.argv.slice(2);
const path = process.env.P ?? rawPath;
const base = process.env.BASE || 'http://localhost:4321';
const dir = new URL(`./inh-17/step-${step}/`, import.meta.url);
mkdirSync(dir, { recursive: true });
const f = (n) => new URL(n, dir).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
for (const w of [1440, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: w === 1440 ? 900 : 844 }, colorScheme: process.env.THEME || 'light' });
  const p = await c.newPage();
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(Number(wait));
  await p.screenshot({ path: f(`top-${w}.png`) });
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 300) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(150); }
  await p.waitForTimeout(3500);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(w, 'height', total, sw > w ? `OVERFLOW scrollWidth ${sw}` : 'no x-overflow');
  await p.screenshot({ path: f(`full-${w}.png`), fullPage: true });
  await c.close();
}
await b.close();
