// INH-19 C: cartoon restyle rest-state checks (flat fills, hard shadow, contrast, no clipping)
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = process.env.BASE || 'http://localhost:4519';
const out = 'C:/inherit-hq/projects/website/qa/inh-19/qa/shotsC/';
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const log = [];
const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
let bad = 0;
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const nums = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const pages = [['/', '.loud__stamp'], ['/free-read/', '.in-stamp'], ['/services/codebase-cleanup/', '.in-band__stamps .in-stamp']];
for (const theme of ['light', 'dark']) for (const [w, h] of [[1440, 900], [390, 844], [360, 740]]) for (const [path, sel] of pages) {
  if (w === 360 && path.startsWith('/services')) continue;
  const c = await b.newContext({ viewport: { width: w, height: h } });
  const p = await c.newPage();
  await p.addInitScript((t) => localStorage.setItem('inherit-theme', t), theme);
  await p.goto(base + path, { waitUntil: 'networkidle' });
  const n = await p.$$eval(sel, (e) => e.length);
  for (let i = 0; i < n; i++) {
    await p.$$eval(sel, (els, i) => els[i].scrollIntoView({ block: 'center' }), i);
    await p.waitForTimeout(4200);
    const r = await p.$$eval(sel, (els, i) => {
      const e = els[i]; const cs = getComputedStyle(e);
      let pageBg = 'rgb(0,0,0)'; for (let x = e.parentElement; x; x = x.parentElement) { const b = getComputedStyle(x).backgroundColor; if (b !== 'rgba(0, 0, 0, 0)') { pageBg = b; break; } }
      const q = e.getBoundingClientRect();
      const ext = parseFloat(cs.getPropertyValue('--st-w') || 0) + parseFloat(cs.getPropertyValue('--st-o') || 0) + parseFloat(cs.getPropertyValue('--st-d') || 0);
      return { bg: cs.backgroundImage, bgc: cs.backgroundColor, shadow: cs.boxShadow, filter: cs.filter, color: cs.color, border: cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor, pageBg, left: q.left, right: q.right, ext, op: cs.opacity, sw: document.documentElement.scrollWidth, iw: innerWidth, text: e.textContent.trim().slice(0, 14), before: getComputedStyle(e, '::before').width, after: getComputedStyle(e, '::after').width, tilt: cs.getPropertyValue('--tilt').trim() };
    }, i);
    // gradients: every linear-gradient(a, a) must have identical colours
    const grads = [...r.bg.matchAll(/linear-gradient\(([^)]*\)[^)]*|[^)]*)\)/g)];
    const raw = r.bg.match(/linear-gradient\(rgb[a]?\([^)]*\), rgb[a]?\([^)]*\)\)/g) || [];
    const sameColour = raw.every((g) => { const m = g.match(/rgba?\([^)]*\)/g); return m[0] === m[1]; });
    const anyOther = /radial|conic|url\(/.test(r.bg) || (r.bg.match(/linear-gradient/g) || []).length !== raw.length;
    const blurs = (r.shadow.match(/rgba?\([^)]*\)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/g) || []).map((s) => +s.match(/([\d.]+)px$/)[1]);
    const hardOnly = blurs.every((v) => v === 0);
    const filterOk = r.filter === 'none' || /0px 0px 0px/.test(r.filter);
    const ink = nums(r.color), bgc = nums(r.bgc);
    const ccr = cr(ink, bgc);
    // shadow colour vs page bg
    const lastShadow = r.shadow.match(/rgba?\([^)]*\)/g).pop();
    const shc = nums(lastShadow); const pbg = nums(r.pageBg);
    const shCr = cr(shc, pbg);
    const inside = r.left - r.ext >= 0 && r.right + r.ext <= r.iw && r.sw <= r.iw;
    const ok = sameColour && !anyOther && hardOnly && filterOk && ccr >= 4.5 && shCr >= 2 && inside && r.op === '1' && r.before === '0px';
    if (!ok) bad++;
    L(`${ok ? 'ok  ' : 'FAIL'} ${theme} ${w} ${path} #${i} "${r.text}" flatGrad=${sameColour && !anyOther} blurs=${JSON.stringify(blurs)} filter=${r.filter.slice(0, 40)} textCR=${ccr.toFixed(2)} shadowVsPage=${shCr.toFixed(1)} (${lastShadow}) inViewport=${inside} [${r.left.toFixed(0)},${r.right.toFixed(0)}] ext=${r.ext} fold=${r.before} tilt=${r.tilt}`);
    if (i < 2 && theme !== 'x') { const el = (await p.$$(sel))[i]; const bx = await el.boundingBox(); await p.screenshot({ path: out + `${theme}-${w}-${path.replace(/\W/g, '_')}-${i}.png`, clip: { x: Math.max(0, bx.x - 24), y: Math.max(0, bx.y - 24), width: Math.min(w, bx.width + 48), height: bx.height + 48 } }); }
  }
  await c.close();
}
writeFileSync(out + 'log.txt', log.join('\n'));
await b.close();
console.log('bad', bad);
