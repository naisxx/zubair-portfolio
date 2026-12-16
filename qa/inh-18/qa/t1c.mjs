// fix 1: timing + a11y + final state + resize + pixel equality with motion-off
import { chromium } from 'playwright';
import { PNG } from 'pngjs'; import pixelmatch from 'pixelmatch';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = 'http://localhost:4518';
const out = 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots1/'; mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const log = []; const L = (...a) => { console.log(...a); log.push(a.join(' ')); };
async function scrollAll(p) { const total = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < total; y += 300) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(150); } }
for (const theme of ['light', 'dark']) for (const w of [1440, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.addInitScript(t => localStorage.setItem('inherit-theme', t), theme);
  await p.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await p.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
  // sample hero note 1 (index 1) timeline from first frame
  const tl = await p.evaluate(() => new Promise(res => {
    const el = document.querySelectorAll('.pen-note')[1]; const t0 = performance.now(); const s = [];
    (function f() { const t = performance.now() - t0; const mi = getComputedStyle(el).maskImage; s.push([Math.round(t), +getComputedStyle(el).getPropertyValue('--t') || 0, el.hasAttribute('data-done')]); if (t < 5500) requestAnimationFrame(f); else res({ s, delay: getComputedStyle(el).animationDelay, dur: getComputedStyle(el).animationDuration, pk: el.style.getPropertyValue('--pk'), tot: el.style.getPropertyValue('--tot'), nlines: (el.style.maskImage || '').split('linear-gradient').length - 1 }); })();
  }));
  const first = tl.s.find(x => x[1] > 0); const last = tl.s.find(x => x[1] >= 1); const done = tl.s.find(x => x[2]);
  L(`[${theme} ${w}] note1 delay=${tl.delay} dur=${tl.dur} pk=${tl.pk} tot=${tl.tot} lines=${tl.nlines} firstInk@${first && first[0]}ms t=1@${last && last[0]}ms done@${done && done[0]}ms`);
  // monotonic
  let mono = true; for (let i = 1; i < tl.s.length; i++) if (tl.s[i][1] < tl.s[i-1][1] - 1e-6) mono = false; L(`  monotonic --t: ${mono}`);
  await p.waitForTimeout(500);
  await scrollAll(p); await p.waitForTimeout(8000); await p.evaluate(() => scrollTo(0, 0));
  const fin = await p.evaluate(() => [...document.querySelectorAll('.pen-note')].map((e, i) => ({ i, done: e.hasAttribute('data-done'), mask: getComputedStyle(e).maskImage, text: e.textContent.trim() })));
  L(`  final: all done=${fin.every(x => x.done)} all mask none=${fin.every(x => x.mask === 'none')}; not done: ${fin.filter(x => !x.done).map(x => x.i)}`);
  // pixel equality vs motion-off for note elements (visible in hero)
  if (theme === 'light') {
    const shots = [];
    for (const i of [1, 3]) { const h = (await p.$$('.pen-note'))[i]; await h.scrollIntoViewIfNeeded(); shots.push(await h.screenshot()); }
    const ctx2 = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme });
    const p2 = await ctx2.newPage(); await p2.addInitScript(() => localStorage.setItem('inherit-motion', 'off'));
    await p2.goto(base + '/', { waitUntil: 'networkidle' }); await p2.waitForTimeout(800);
    let k = 0;
    for (const i of [1, 3]) { const h = (await p2.$$('.pen-note'))[i]; await h.scrollIntoViewIfNeeded(); const s2 = await h.screenshot(); const A = PNG.sync.read(shots[k]), B = PNG.sync.read(s2); const diff = (A.width === B.width && A.height === B.height) ? pixelmatch(A.data, B.data, null, A.width, A.height, { threshold: 0.1 }) : 'size-mismatch'; L(`  pixel diff after-anim vs motion-off note ${i}: ${diff}`); writeFileSync(out + `final-${w}-note${i}.png`, shots[k]); k++; }
    await ctx2.close();
  }
  await ctx.close();
}
// resize mid-state: load at 1440 and resize to 768/390 quickly, check mask count == rendered lines
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  for (const w of [1024, 768, 390, 1440]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(400);
    const r = await p.evaluate(() => [...document.querySelectorAll('.pen-note')].map((el, i) => {
      if (el.hasAttribute('data-done')) return null; // done notes need no mask
      const keep = el.style.transform; el.style.transform = 'none'; const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const lines = []; let n;
      while ((n = walker.nextNode())) for (let k = 0; k < n.length; k++) { if (!n.data[k].trim()) continue; const rg = document.createRange(); rg.setStart(n, k); rg.setEnd(n, k + 1); const q = rg.getBoundingClientRect(); const mid = (q.top + q.bottom) / 2; let Ln = lines.find(l => mid > l.t && mid < l.b); if (!Ln) lines.push({ t: q.top, b: q.bottom }); }
      el.style.transform = keep; const mi = (el.style.maskImage || '').split('linear-gradient').length - 1; return { i, L: lines.length, mi };
    }).filter(Boolean));
    L(`resize ${w}: undone notes ${r.length}, mismatches: ${JSON.stringify(r.filter(x => x.L !== x.mi))}`);
  }
  await ctx.close();
}
// a11y
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const snap = await p.locator('body').ariaSnapshot();
  writeFileSync(out + 'aria.txt', snap);
  for (const s of ['Nobody rewrites a 15-year-old system and keeps their weekends.', 'In writing, before we start. Miss the target, pay less.']) L(`aria has intact sentence "${s.slice(0, 30)}...": ${snap.includes(s)}`);
  const sp = await p.evaluate(() => [...document.querySelectorAll('.pen-note')].map(e => ({ n: e.querySelectorAll('span,canvas').length, ah: e.getAttribute('aria-hidden'), t: e.textContent.trim() })));
  L('note extra spans: ' + JSON.stringify(sp.map(x => [x.n, x.ah])));
  await ctx.close();
}
writeFileSync(out + 'log.txt', log.join('\n'));
await b.close();
