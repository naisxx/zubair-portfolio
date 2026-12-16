import { chromium } from 'playwright';
const phase = process.argv[2] || 'after'; const base = process.env.BASE || 'http://localhost:4321';
const out = (n) => new URL(`./inh-18/fix-6/${phase}-${n}.png`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme }); const p = await c.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' }); const o = p.locator('.in-code'); await o.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
  await o.screenshot({ path: out(`oss-${theme}`) }); await c.close();
}
for (const w of [390, 360]) {
  const c = await b.newContext({ viewport: { width: w, height: 800 } }); const p = await c.newPage();
  await p.goto(base + '/free-read/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  const d = p.locator('.docstack'); await d.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  const boxes = await p.evaluate(() => [...document.querySelectorAll('.docstack .in-stamp')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }));
  console.log(w, 'stamp x-ranges', JSON.stringify(boxes), 'overflow-x', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  await p.screenshot({ path: out(`freeread-${w}`) }); await c.close();
}
await b.close();
