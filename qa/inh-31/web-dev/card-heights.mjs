import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [1440, 1024, 768, 390]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' })).newPage();
  await p.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle' });
  const r = await p.evaluate(() => ({
    cards: [...document.querySelectorAll('#cases [data-case-card]')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.caseCard.slice(0, 12), Math.round(r.left), Math.round(r.top), Math.round(r.height)]; }),
    pen: !!document.querySelector('#cases [data-case-card]:first-child svg, #cases .pen, #cases [class*=pen]'),
  }));
  console.log(w, JSON.stringify(r));
}
await b.close();
