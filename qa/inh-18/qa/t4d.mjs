// fix 4: band stamp entrance frames + final states in all modes
import { chromium } from 'playwright'; import { writeFileSync } from 'node:fs';
const base = 'http://localhost:4518'; const dir = 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots4/'; const b = await chromium.launch(); const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
for (const theme of ['light', 'dark']) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.addInitScript((t) => localStorage.setItem('inherit-theme', t), theme);
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const top = await p.evaluate(() => { const l = document.querySelector('.loud'); return l.getBoundingClientRect().top + scrollY; });
  for (let y = 0; y < top - 600; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
  const s = await p.evaluate((top) => new Promise((res) => {
    const st = document.querySelector('.loud__stamp'); const L0 = document.querySelector('.loud'); scrollTo(0, top - 150); const t0 = performance.now(); const out = [];
    (function f() { const t = performance.now() - t0; const cs = getComputedStyle(st); const m = new DOMMatrix(cs.transform); out.push([Math.round(t), +cs.opacity, +(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(1), +m.m23.toFixed(3), +m.m22.toFixed(3), +Math.hypot(m.m11, m.m12).toFixed(3), cs.filter.slice(0, 60)]); if (t < 4200) requestAnimationFrame(f); else res(out); })();
  }), top);
  const pick = s.filter((_, i) => i % 12 === 0);
  L(theme, 'time ms | opacity | angle deg | m23 (rotateX) | m22 | xscale | filter');
  pick.forEach((r) => L(' ', r.join(' | ')));
  const mx = Math.max(...s.map((r) => r[5])); L(`  max x-scale ${mx} (slam would be 2.4)`);
  const first = s.find((r) => r[1] > 0); const lastr = s[s.length - 1]; L(`  first visible @${first[0]}ms angle ${first[2]}, final angle ${lastr[2]} opacity ${lastr[1]}`);
  // pressed frames screenshots
  await p.close();
}
// finals
const modes = { 'js-off': { js: false }, 'motion-off': { off: true }, reduced: { reduced: true }, 'motion-on': {} };
for (const [name, o] of Object.entries(modes)) for (const w of [1440, 390]) for (const theme of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: w, height: 844 }, javaScriptEnabled: o.js !== false, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  const p = await c.newPage(); await p.addInitScript((a) => { localStorage.setItem('inherit-theme', a[0]); if (a[1]) localStorage.setItem('inherit-motion', 'off'); }, [theme, !!o.off]);
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  if (o.js !== false) { await p.evaluate(() => { const l = document.querySelector('.loud'); scrollTo(0, l.getBoundingClientRect().top + scrollY - 100); }); await p.waitForTimeout(4000); }
  const r = await p.evaluate(() => { const st = document.querySelector('.loud__stamp'); const cs = getComputedStyle(st); const m = new DOMMatrix(cs.transform); const q = st.getBoundingClientRect(); return { op: cs.opacity, ang: +(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(1), m23: +m.m23.toFixed(3), scale: +Math.hypot(m.m11, m.m12).toFixed(3), anim: cs.animationName, l: Math.round(q.left), r: Math.round(q.right), ox: document.documentElement.scrollWidth > innerWidth }; });
  const good = r.op === '1' && r.ang === -8 && Math.abs(r.m23) < 0.01 && r.scale === 1 && r.l >= 0 && r.r <= w && !r.ox;
  L(good ? 'PASS' : 'FAIL', name, w, theme, JSON.stringify(r));
  if (theme === 'light' && !(o.js !== false && !o.off && !o.reduced)) { await (await p.$('.loud')).screenshot({ path: dir + `band-${name}-${w}.png` }); }
  await c.close();
}
writeFileSync(dir + 'band-log.txt', log.join('\n')); await b.close();
