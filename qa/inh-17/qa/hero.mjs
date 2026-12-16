import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto(process.argv[2] + '/', { waitUntil: 'commit' });
const out = await p.evaluate(() => new Promise((res) => {
  const t0 = performance.now(); const seen = new Map();
  const tick = () => {
    const now = performance.now() - t0;
    const root = document.querySelector('.h2x__grid');
    if (root) for (const a of root.getAnimations({ subtree: true })) {
      const t = a.effect.target; const key = a; 
      let r = seen.get(key); if (!r) { r = { label: (t.closest('.pen-note')?.textContent || t.closest('.mark')?.textContent || t.closest('li')?.textContent || t.tagName).trim().slice(0, 32), kind: t.closest('.pen-note') ? 'note' : (t.closest('.pen-svg')?.className?.baseVal || '') + (t.closest('.h2x__facts') ? 'tick' : ''), name: a.animationName, start: null, end: null }; seen.set(key, r); }
      const pr = a.effect.getComputedTiming().progress;
      if (pr > 0 && r.start === null) r.start = Math.round(now);
      if (pr >= 1 && r.end === null) r.end = Math.round(now);
    }
    if (now < 8000) requestAnimationFrame(tick); else res([...seen.values()]);
  }; tick();
}));
out.sort((a, c) => (a.start ?? 1e9) - (c.start ?? 1e9));
for (const o of out) console.log(o.start, o.end, o.name, o.kind, '|', o.label);
await b.close();
