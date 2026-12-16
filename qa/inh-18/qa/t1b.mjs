import { chromium } from 'playwright';
const base = 'http://localhost:4518';
const b = await chromium.launch();
for (const w of [1440, 768, 390]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const r = await p.evaluate(() => [...document.querySelectorAll('.pen-note')].map((el, i) => {
    el.style.transform = 'none'; // note: measured per character
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const lines = []; let n;
    while ((n = walker.nextNode())) for (let k = 0; k < n.length; k++) { if (!n.data[k].trim()) continue; const rg = document.createRange(); rg.setStart(n, k); rg.setEnd(n, k + 1); const q = rg.getBoundingClientRect(); const mid = (q.top + q.bottom) / 2; let L = lines.find(l => mid > l.t && mid < l.b); if (!L) { L = { t: q.top, b: q.bottom, s: '' }; lines.push(L); } L.s += n.data[k]; }
    const mi = (el.style.maskImage || '').split('linear-gradient').length - 1;
    return { i, html: el.innerHTML.slice(0, 120), chars: lines.map(l => l.s.length), L: lines.length, mi, brs: el.querySelectorAll('br').length };
  }));
  console.log(w, r.filter(x => x.L !== x.mi || [1,2,3,7].includes(x.i)).map(x => JSON.stringify(x)).join('\n'));
}
await b.close();
