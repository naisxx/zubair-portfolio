// Flags layout containers (grid/flex/inline-*) with direct non-whitespace text AND element children, plus horizontal overflow.
// Usage: BASE=http://127.0.0.1:4399 node qa/bullets-fix/scan.mjs
import { chromium } from 'playwright';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const BASE = process.env.BASE || 'http://127.0.0.1:4399';
function walk(d, out = []) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p, out) : f === 'index.html' && out.push(p); } return out; }
const pages = walk('dist').map((p) => '/' + relative('dist', p).replace(/\\/g, '/').replace(/index\.html$/, ''));
const browser = await chromium.launch();
let hits = 0;
for (const w of [360, 768, 1440, 1800]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  for (const path of pages) {
    await page.goto(BASE + path, { waitUntil: 'load' });
    const res = await page.evaluate(() => {
      const out = [];
      const sel = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '');
      for (const e of document.body.querySelectorAll('*')) {
        if (['SCRIPT', 'STYLE', 'SVG', 'svg'].includes(e.tagName)) continue;
        const d = getComputedStyle(e).display;
        if (!/grid|flex/.test(d)) continue;
        const kids = [...e.childNodes];
        const txt = kids.filter((n) => n.nodeType === 3 && n.textContent.trim());
        const els = kids.filter((n) => n.nodeType === 1);
        if (txt.length && els.length) out.push({ k: 'mixed', el: sel(e), parent: e.parentElement && sel(e.parentElement), display: d, text: txt.map((t) => t.textContent.trim().slice(0, 30)).join('|'), kids: els.map((x) => x.tagName.toLowerCase()).join(',') });
      }
      const de = document.documentElement;
      if (de.scrollWidth > de.clientWidth + 1) out.push({ k: 'hscroll', sw: de.scrollWidth, cw: de.clientWidth });
      return out;
    });
    for (const r of res) { hits++; console.log(w, path, JSON.stringify(r)); }
  }
  await ctx.close();
}
await browser.close();
console.log('pages', pages.length, 'hits', hits);
