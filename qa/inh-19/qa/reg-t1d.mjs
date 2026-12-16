// fix 1: per-line ink fraction at paused animation times (proves line 1 completes before line 2 starts)
import { chromium } from 'playwright'; import { PNG } from 'pngjs'; import { writeFileSync } from 'node:fs';
const base = 'http://localhost:4519'; const out = 'C:/inherit-hq/projects/website/qa/inh-19/qa/reg-shots1/';
const b = await chromium.launch(); const log = [];
for (const [w, idx] of [[1440, 1], [1440, 3], [390, 1], [390, 3], [390, 7]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const els = await p.$$('.pen-note'); const el = els[idx];
  await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(9000); // let it finish
  // reload-less: replay by removing data-done and re-adding data-in
  const lines = await p.evaluate(i => { const e = document.querySelectorAll('.pen-note')[i]; const k = e.style.transform; e.style.transform = 'none'; const base = e.getBoundingClientRect(); const rr = document.createRange(); rr.selectNodeContents(e); const rs = [...rr.getClientRects()].filter(q => q.width > 0).sort((a, b) => a.top - b.top); const ls = []; for (const q of rs) { const l = ls[ls.length - 1]; if (l && (q.top + q.bottom) / 2 < l.b) { l.b = Math.max(l.b, q.bottom); l.t = Math.min(l.t, q.top); } else ls.push({ t: q.top, b: q.bottom }); } e.style.transform = k; return ls.map(l => [l.t - base.top, l.b - base.top]); }, idx);
  await p.evaluate(i => { document.querySelectorAll('.pen-note')[i].style.transform = 'none'; }, idx); const full = PNG.sync.read(await el.screenshot()); // transformed bounding box; note rotation small, use bands approx
  const ink = (png, y0, y1) => { let n = 0; for (let y = Math.max(0, Math.floor(y0)); y < Math.min(png.height, Math.ceil(y1)); y++) for (let x = 0; x < png.width; x++) { const o = (y * png.width + x) * 4; if (png.data[o] + png.data[o + 1] + png.data[o + 2] < 600) n++; } return n; };
  const total = lines.map(l => ink(full, l[0], l[1]));
  // pause at fractions
  const rows = [];
  for (const f of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1]) {
    await p.evaluate(i => { const e = document.querySelectorAll('.pen-note')[i]; e.removeAttribute('data-done'); e.style.animation = 'none'; e.style.transform = 'none'; }, idx);
    // emulate: set --t directly through style (the registered property drives mask)
    await p.evaluate(([i, f]) => { const e = document.querySelectorAll('.pen-note')[i]; e.style.setProperty('--t', String(f)); }, [idx, f]);
    await p.waitForTimeout(100);
    const s = PNG.sync.read(await el.screenshot());
    rows.push([f, ...lines.map((l, j) => +(ink(s, l[0], l[1]) / total[j]).toFixed(2))]);
  }
  log.push(`w=${w} note=${idx} lines=${lines.length}\n` + rows.map(r => '  t=' + r[0] + ' perLineInk=' + r.slice(1).join(', ')).join('\n'));
  console.log(log[log.length - 1]);
  await p.close();
}
writeFileSync(out + 'perline-ink.txt', log.join('\n')); await b.close();
