// Independent clip check (QA). Every interactive element AND every text run vs every clipping ancestor
// (overflow hidden/clip) and the viewport. Usage: node clip-check.mjs <baseUrl> <label> [scheme]
import { chromium } from 'playwright';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
const BASE = process.argv[2], LABEL = process.argv[3], SCHEME = process.argv[4] || 'light';
const DIST = process.env.DIST;
const pages = []; (function walk(d, p) { for (const f of readdirSync(d)) { const fp = d + '/' + f; if (statSync(fp).isDirectory()) { if (f !== '_astro') walk(fp, p + f + '/'); } else if (f === 'index.html') pages.push(p); } })(DIST, '/');
const WIDTHS = [320,344,360,390,601,768,1440];
const b = await chromium.launch(); const all = [];
for (const w of WIDTHS) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', colorScheme: SCHEME });
  const p = await ctx.newPage();
  for (const path of pages) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 25)); } scrollTo(0, 0); });
    await p.waitForTimeout(150);
    const r = await p.evaluate(() => {
      const out = []; const vw = document.documentElement.clientWidth; const TOL = 0.75;
      const name = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
      const visible = (el) => { for (let a = el; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return true; };
      const skip = (el) => el.closest('script,style,noscript,template,[hidden],.sr-only,.sr,.in-marquee,.skip') || (el.closest('details:not([open])') && !el.closest('summary'));
      const clips = (el) => { const l = []; for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if (/(hidden|clip)/.test(c.overflowX) || /(hidden|clip)/.test(c.overflowY)) l.push(a); } return l; };
      const test = (rc, el, kind, label) => {
        if (rc.width < 1 || rc.height < 1) return;
        if (rc.left < -TOL || rc.right > vw + TOL) out.push({ kind, label, issue: 'viewport', el: name(el), over: +(Math.max(-rc.left, rc.right - vw)).toFixed(1) });
        for (const a of clips(el)) {
          const ar = a.getBoundingClientRect(); const c = getComputedStyle(a);
          if (a === document.body) continue;
          const bl = ar.left + parseFloat(c.borderLeftWidth), br = ar.right - parseFloat(c.borderRightWidth);
          const ox = Math.max(bl - rc.left, rc.right - br);
          if (/(hidden|clip)/.test(c.overflowX) && ox > TOL) out.push({ kind, label, issue: 'clipped-x', el: name(el), clip: name(a), over: +ox.toFixed(1) });
        }
      };
      for (const el of document.querySelectorAll('a[href],button,input,select,textarea,summary,[role=button],[tabindex]:not([tabindex="-1"])')) {
        if (skip(el) || !visible(el)) continue; if (el.matches('input[type=hidden]')) continue;
        test(el.getBoundingClientRect(), el, 'interactive', (el.innerText || el.getAttribute('aria-label') || el.name || '').trim().slice(0, 40));
      }
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const range = document.createRange();
      for (let n; (n = tw.nextNode());) {
        if (!n.nodeValue.trim()) continue; const el = n.parentElement; if (!el || skip(el) || el.closest('svg') || el.closest('[aria-hidden="true"]') || !visible(el)) continue;
        range.selectNodeContents(n);
        for (const rc of range.getClientRects()) test(rc, el, 'text', n.nodeValue.trim().slice(0, 40));
      }
      const seen = new Set(); return out.filter(o => { const k = o.kind + o.label + o.issue + o.clip; if (seen.has(k)) return false; seen.add(k); return true; });
    });
    for (const x of r) all.push({ w, path, scheme: SCHEME, ...x });
  }
  await ctx.close();
}
await b.close();
writeFileSync(`clip-${LABEL}-${SCHEME}.json`, JSON.stringify(all, null, 1));
console.log(LABEL, SCHEME, 'pages', pages.length, 'findings', all.length);
const by = {}; for (const f of all) { const k = f.w; by[k] = (by[k] || 0) + 1; } console.log('by width', JSON.stringify(by));
