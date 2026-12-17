// INH-25 2A: JS-off and reduced-motion final state, phone menu links, nav targets.
import { chromium } from 'playwright';
const base = 'http://127.0.0.1:4325'; const b = await chromium.launch();
for (const path of ['/services/', '/about/']) {
  const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } }); const p = await c.newPage();
  await p.goto(base + path); const r = await p.evaluate(() => ({ hidden: [...document.querySelectorAll('.in-stamp,[data-reveal]')].filter((e) => getComputedStyle(e).opacity === '0').length }));
  console.log(path, 'JS off, elements at opacity 0:', r.hidden); await c.close();
  const c2 = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } }); const p2 = await c2.newPage();
  await p2.goto(base + path); await p2.waitForTimeout(500);
  console.log(path, 'reduced motion, stamps opacity:', await p2.evaluate(() => [...document.querySelectorAll('.in-stamp')].map((e) => getComputedStyle(e).opacity)));
  await c2.close();
}
const c3 = await b.newContext({ viewport: { width: 390, height: 800 } }); const p3 = await c3.newPage();
await p3.goto(base + '/'); await p3.click('#in-menu-btn'); await p3.waitForTimeout(600);
console.log('menu hrefs', await p3.$$eval('.in-menu__nav a', (a) => a.map((x) => x.getAttribute('href'))));
await b.close();
