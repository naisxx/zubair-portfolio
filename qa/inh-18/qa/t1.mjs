// INH-18 QA fix 1: handwriting line by line
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = process.env.BASE || 'http://localhost:4518';
const out = 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots1/'; mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const res = {};
for (const w of [1440, 1024, 768, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 } });
  const p = await c.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const info = await p.evaluate(() => [...document.querySelectorAll('.pen-note')].map((el, i) => {
    const keep = el.style.transform; el.style.transform = 'none';
    const r = document.createRange(); r.selectNodeContents(el);
    const tops = [...new Set([...r.getClientRects()].filter(q => q.width > 0).map(q => Math.round(q.top / 4)))];
    el.style.transform = keep;
    return { i, text: el.textContent.trim().slice(0, 50), full: el.textContent.trim(), lines: tops.length, w: el.hasAttribute('data-w'), ah: el.getAttribute('aria-hidden'), mi: (el.style.maskImage || '').split('linear-gradient').length - 1, pk: el.style.getPropertyValue('--pk'), cs: getComputedStyle(el).animationName };
  }));
  res[w] = info;
  await c.close();
}
writeFileSync(out + 'notes.json', JSON.stringify(res, null, 1));
for (const w in res) console.log(w, res[w].map(n => `${n.i}:${n.lines}L/mask${n.mi}/${n.w ? 'W' : 'no'}${n.ah ? '/aria-hidden' : ''} "${n.text}"`).join('\n   '));
await b.close();
