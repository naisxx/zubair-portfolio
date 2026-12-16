import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 360, height: 844 } })).newPage();
await p.goto('http://localhost:4518/free-read/', { waitUntil: 'networkidle' });
const el = await p.$('.docstack'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
await p.evaluate(() => { const e = document.querySelector('.docstack'); scrollTo(0, e.getBoundingClientRect().bottom + scrollY - 500); });
await p.waitForTimeout(500);
await p.screenshot({ path: 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots4/free-docstack-360.png' });
// text glyph extent vs viewport
console.log(JSON.stringify(await p.evaluate(() => { const e = document.querySelector('.docstack .in-stamp'); const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].map(q => [Math.round(q.left), Math.round(q.right)]); })));
await b.close();
