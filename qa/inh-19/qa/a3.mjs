import { chromium } from 'playwright';
import { PNG } from 'pngjs';
const b = await chromium.launch();
for (const [w, h, i] of [[1440, 900, 3], [1440, 900, 5], [1440, 900, 6], [390, 844, 3], [390, 844, 4], [390, 844, 6]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto('http://localhost:4519/', { waitUntil: 'networkidle' });
  const t = await p.evaluate((i) => document.querySelectorAll('[data-reveal="pen"]')[i].getBoundingClientRect().top + scrollY, i);
  // jump (no approach through other triggers) straight to element at 88%
  await p.evaluate(([t, h]) => scrollTo(0, t - h * 0.88), [t, h]);
  await p.waitForTimeout(2500);
  const r = await p.evaluate((i) => { const e = document.querySelectorAll('[data-reveal="pen"]')[i]; const q = e.getBoundingClientRect(); return { din: e.hasAttribute('data-in'), box: [q.left, q.top, q.width, q.height], others: [...document.querySelectorAll('[data-reveal="pen"]')].map((x, j) => [j, x.hasAttribute('data-in'), Math.round(x.getBoundingClientRect().top)]).filter((x) => x[1]) }; }, i);
  await p.screenshot({ path: `C:/inherit-hq/projects/website/qa/inh-19/qa/shotsA/fresh-${w}-pen${i}-parked.png` });
  console.log(w, 'pen', i, 'parked 88% data-in', r.din, 'others played:', JSON.stringify(r.others));
}
await b.close();
