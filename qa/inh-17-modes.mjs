// INH-17 step 6: final-state checks for Home in JS-off, motion-off (switch), prefers-reduced-motion and normal motion (after scrolling),
// at 1440 and 390. Also lists third-party requests and JS transfer size. Usage: BASE=http://localhost:4400 node qa/inh-17-modes.mjs
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const base = process.env.BASE || 'http://localhost:4400';
const dir = new URL('./inh-17/step-6/', import.meta.url); mkdirSync(dir, { recursive: true });
const f = (n) => new URL(n, dir).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
const modes = { 'js-off': { js: false }, 'motion-off': { off: true }, 'reduced': { reduced: true }, 'motion-on': {} };
let bad = 0;
for (const [name, o] of Object.entries(modes)) for (const w of [1440, 390]) {
  const c = await b.newContext({ viewport: { width: w, height: w === 1440 ? 900 : 844 }, javaScriptEnabled: o.js !== false, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  const p = await c.newPage();
  const foreign = new Set(); let jsBytes = 0;
  p.on('response', async (r) => { const u = new URL(r.url()); if (u.origin !== new URL(base).origin) foreign.add(u.origin); if (/\.js(\?|$)/.test(u.pathname)) { const h = r.headers(); jsBytes += Number(h['content-length'] || (await r.body()).length); } });
  if (o.off) await p.addInitScript(() => localStorage.setItem('inherit-motion', 'off'));
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  if (o.js !== false) { const total = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < total; y += 400) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(120); } await p.waitForTimeout(7500); await p.evaluate(() => scrollTo(0, 0)); }
  if (o.js !== false && !o.off && !o.reduced && w > 900) { await p.evaluate(() => { const s = document.querySelector('.cl'); scrollTo(0, s.getBoundingClientRect().top + scrollY + s.offsetHeight - 780 - 64 + 2); }); await p.waitForTimeout(2000); }
  const r = await p.evaluate(() => {
    const cs = (e) => getComputedStyle(e);
    const out = { dash: 0, wipe: 0, note: 0, reveal: 0, loud: [] , nPaths: 0, nWipe: 0, nNote: 0, nReveal: 0 };
    document.querySelectorAll('.pen-svg:not([data-wipe]) path').forEach((e) => { out.nPaths++; if (!['0px', '0'].includes(cs(e).strokeDashoffset)) out.dash++; });
    document.querySelectorAll('.pen-svg[data-wipe]').forEach((e) => { out.nWipe++; const c = cs(e).clipPath; if (c !== 'none' && !/-10%/.test(c) ) out.wipe++; if (c !== 'none' && /^inset\(-?[\d.]+% 100%/.test(c)) out.wipe++; });
    document.querySelectorAll('.pen-note').forEach((e) => { out.nNote++; const c = cs(e).clipPath; if (c !== 'none' && /100%/.test(c)) out.note++; });
    document.querySelectorAll('[data-reveal]').forEach((e) => { out.nReveal++; if (cs(e).opacity !== '1') out.reveal++; });
    const L = document.querySelector('.loud__panel'); out.loud = [cs(L).clipPath, [...document.querySelectorAll('.loud__words span')].map((e) => cs(e).opacity + '/' + cs(e).transform).join(' '), cs(document.querySelector('.loud__stamp')).opacity, cs(document.querySelector('.loud__cmd')).width];
    out.cl = [document.querySelector('[data-cl=count]').textContent, [...document.querySelectorAll('.cl__ln')].filter((e) => cs(e).display !== 'none' && e.getBoundingClientRect().height > 2).length, cs(document.querySelector('.cl__stage')).position];
    out.ox = document.documentElement.scrollWidth > innerWidth;
    return out;
  });
  const ok = r.dash === 0 && r.wipe === 0 && r.note === 0 && r.reveal === 0 && ['none','inset(0px)'].includes(r.loud[0]) && r.loud[2] === '1' && !r.ox && r.cl[0] === '141,880' && r.cl[1] === 13 && (w > 900 || r.cl[2] === 'static');
  if (!ok) bad++;
  console.log(ok ? 'PASS' : 'FAIL', name, w, JSON.stringify(r), 'third-party:', [...foreign].join(',') || 'none', 'js bytes:', jsBytes);
  await p.screenshot({ path: f(`${name}-${w}-full.png`), fullPage: true });
  await c.close();
}
await b.close();
process.exit(bad ? 1 : 0);
