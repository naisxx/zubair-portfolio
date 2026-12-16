// INH-18 fix 4 shots: stamps on Home band + footer, and free-read hero/sidebar, light+dark, 1440+390. Usage: node qa/inh-18-shoot4.mjs <before|after>
import { chromium } from 'playwright';
const phase = process.argv[2] || 'before';
const base = process.env.BASE || 'http://localhost:4321';
const out = (n) => new URL(`./inh-18/fix-4/${phase}-${n}.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
for (const theme of ['light', 'dark']) for (const w of [1440, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme });
  const p = await c.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const band = p.locator('.loud'); await band.scrollIntoViewIfNeeded(); await p.waitForTimeout(4200);
  await band.screenshot({ path: out(`home-band-${w}-${theme}`) });
  console.log('home', w, theme, 'overflow-x', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  await p.goto(base + '/free-read/', { waitUntil: 'networkidle' });
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 400) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(100); }
  await p.waitForTimeout(2500); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
  console.log('free-read', w, theme, 'overflow-x', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'stamps', await p.locator('.in-stamp').count());
  await p.screenshot({ path: out(`free-read-${w}-${theme}`), fullPage: true });
  await c.close();
}
// footer stamps live on pages with the band, e.g. a case study
const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
const p = await c.newPage(); await p.goto(base + '/services/codebase-cleanup/', { waitUntil: 'networkidle' });
const f = p.locator('.in-band'); if (await f.count()) { await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500); await f.screenshot({ path: out('footer-band-1440') }); }
await b.close();
