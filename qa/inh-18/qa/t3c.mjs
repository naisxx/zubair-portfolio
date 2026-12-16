import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto('http://localhost:4518/', { waitUntil: 'networkidle' });
const cl = await p.evaluate(() => { const s = document.querySelector('.cl'); return { top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight }; });
let bad = 0;
for (const f of [-0.05, 0, .1, .2, .3, .4, .5, .6, .7, .75, .8, .9, .95, 1, 1.1]) {
  await p.evaluate(([t, h, f]) => scrollTo(0, t + (h - 780 - 64) * f), [cl.top, cl.h, f]); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const rows = [...document.querySelectorAll('.cl__ln')].filter(e => e.getBoundingClientRect().height > 2); const nums = rows.map(e => e.querySelector('.cl__n').textContent.trim()); const struck = rows.filter(e => e.classList.contains('is-struck')).length; return { count: document.querySelector('[data-cl=count]').textContent, removed: document.querySelector('[data-cl=removed]').textContent, rows: rows.length, contiguous: nums.every((n, i) => +n === i + 1), nums: nums.join(","), struck, headerGone: [...document.querySelectorAll('.cl__ln--gone')].filter(e => e.getBoundingClientRect().height > 2).length, bar: document.querySelector('.cl__track i').style.width || getComputedStyle(document.querySelector('.cl__track i')).transform }; });
  if (!r.contiguous) bad++;
  console.log(f, JSON.stringify(r));
}
console.log('non-contiguous settled states:', bad); await b.close();
