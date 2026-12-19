import { chromium } from 'playwright';
const b = await chromium.launch(); const out=[];
for (const w of [768,800,860,900,960,990,1000,1100,1440]) for (const th of ['light','dark']) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } });
  await p.addInitScript((t)=>localStorage.setItem('inherit-theme',t), th);
  await p.goto('http://127.0.0.1:4321/'); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const wm=document.querySelector('.in-header .in-wordmark').getBoundingClientRect(); const h=document.querySelector('.in-header'); const end=document.querySelector('.in-header__end').getBoundingClientRect(); return { wmH: Math.round(wm.height), overflow: document.documentElement.scrollWidth>innerWidth, endRight: Math.round(end.right), vw: innerWidth, hdrOverflow: h.scrollWidth>h.clientWidth }; });
  out.push(w+' '+th+' '+JSON.stringify(r)); await p.close();
}
console.log(out.join('\n')); await b.close();
