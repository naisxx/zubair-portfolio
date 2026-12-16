import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [1440, 1024, 390]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.goto('http://localhost:4518/case-studies/', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  console.log(w, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.cards3 [data-case-card] .in-case')].map(a => { const r = a.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), Math.round(a.querySelector('.in-case__foot').getBoundingClientRect().top)]; }))));
  if (w === 1440) await p.screenshot({ path: 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots2/case-studies-1440.png' });
}
await b.close();
