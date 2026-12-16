// INH-18 before/after shots. Usage: node qa/inh-18-shoot.mjs <before|after> [fix]  (BASE defaults to the dev server on 4321)
import { chromium } from 'playwright';
const [phase = 'before', only = 'all'] = process.argv.slice(2);
const base = process.env.BASE || 'http://localhost:4321';
const out = (fix, n) => new URL(`./inh-18/fix-${fix}/${phase}-${n}.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
const want = (n) => only === 'all' || only === String(n);
// Fix 1: handwriting frames. Load, then grab the hero margin at fixed times after load.
if (want(1)) for (const w of [1440, 390]) for (const theme of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme });
  const p = await c.newPage();
  await p.goto(base + '/', { waitUntil: 'commit' });
  await p.waitForSelector('.h2x__grid[data-in]', { state: 'attached' });
  const t0 = Date.now();
  const times = w === 1440 ? [1800, 2200, 4300, 5600] : [1800, 2200, 4300];
  for (const t of times) {
    const wait = t - (Date.now() - t0); if (wait > 0) await p.waitForTimeout(wait);
    const box = await p.locator('.h2x__margin').boundingBox();
    await p.screenshot({ path: out(1, `${w}-${theme}-t${t}`), fullPage: true, clip: { x: Math.max(0, box.x - 10), y: box.y, width: Math.min(w, box.width + 20), height: box.height } });
  }
  await c.close();
}
// Fix 2: cases row at rest and with the middle card hovered.
if (want(2)) for (const w of [1440, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 } });
  const p = await c.newPage(); await p.goto(base + '/', { waitUntil: 'networkidle' });
  const sec = p.locator('#cases .cards3'); await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
  await p.mouse.move(2, 2);
  await sec.screenshot({ path: out(2, `${w}-rest`) });
  if (w === 1440) { await p.locator('[data-case-card]').nth(1).hover(); await p.waitForTimeout(600); await sec.screenshot({ path: out(2, `${w}-hover-middle`) }); }
  await c.close();
}
// Fix 3: syntax colours in the cleanup editor (final state) and the open-source code panel, light and dark.
if (want(3)) for (const theme of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme });
  const p = await c.newPage(); await p.goto(base + '/', { waitUntil: 'networkidle' });
  const top = await p.evaluate(() => { const s = document.querySelector('.cl'); return s.getBoundingClientRect().top + scrollY; });
  const H = await p.evaluate(() => document.querySelector('.cl').offsetHeight);
  for (const fr of [0, 0.5, 1]) { await p.evaluate((v) => scrollTo(0, v), top - 64 + fr * (H - 780)); await p.waitForTimeout(1500); await p.locator('.cl__panel').screenshot({ path: out(3, `cleanup-${theme}-${Math.round(fr * 100)}`) }); }
  const oss = p.locator('.in-code'); await oss.scrollIntoViewIfNeeded(); await p.waitForTimeout(800); await oss.screenshot({ path: out(3, `oss-${theme}`) });
  await c.close();
}
await b.close();
