// Flags elements whose content is wider than the box while overflow is hidden/clip, and anything extending past the viewport.
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://127.0.0.1:4399';
const paths = (await (await fetch(BASE + '/sitemap.xml')).text()).match(/<loc>[^<]+<\/loc>/g).map((s) => new URL(s.slice(5, -6)).pathname);
const b = await chromium.launch(); let n = 0;
for (const w of [360, 768, 1440, 1800]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' })).newPage();
  for (const path of paths) {
    await p.goto(BASE + path, { waitUntil: 'load' });
    const r = await p.evaluate(() => { const out = []; const vw = document.documentElement.clientWidth;
      for (const e of document.body.querySelectorAll('*')) { const s = getComputedStyle(e); if (s.display === 'none' || s.position === 'fixed') continue;
        const rc = e.getBoundingClientRect(); if (!rc.width) continue;
        if (/hidden|clip/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && !['HTML','BODY'].includes(e.tagName)) out.push('clip ' + e.tagName + '.' + e.className + ' ' + e.scrollWidth + '>' + e.clientWidth);
        if (rc.right > vw + 1 && !e.closest('[aria-hidden="true"]') && !/hidden|clip|auto|scroll/.test(getComputedStyle(e.parentElement).overflowX)) out.push('past-viewport ' + e.tagName + '.' + e.className + ' right=' + Math.round(rc.right)); }
      return out.slice(0, 8); });
    for (const x of r) { n++; console.log(w, path, x); }
  }
}
console.log('hits', n); await b.close();
