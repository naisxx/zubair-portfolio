// AEO phase 2 layout check: no horizontal overflow, "Last updated" line visible, at 360 and 1440. Usage: node qa/aeo2-layout.mjs [baseUrl]
import { chromium } from 'playwright';
const base = process.argv[2] || 'http://127.0.0.1:4398';
const paths = ['/services/upkeep/', '/services/ai-integration/', '/services/codebase-cleanup/', '/services/codebase-takeover/', '/case-studies/attractions-venue-takeover/'];
const b = await chromium.launch();
let bad = 0;
for (const w of [360, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
  const pg = await ctx.newPage();
  for (const p of paths) {
    await pg.goto(base + p, { waitUntil: 'networkidle' });
    const r = await pg.evaluate(() => { const e = document.querySelector('.updated'); const q = e?.getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, text: e?.textContent, w: q && Math.round(q.width), h: q && Math.round(q.height), vis: !!e && getComputedStyle(e).visibility !== 'hidden' }; });
    const ok = r.over <= 0 && r.text && r.vis; if (!ok) bad++;
    console.log(w, p, ok ? 'OK' : 'FAIL', JSON.stringify(r));
    if (p.includes('upkeep') || p.includes('attractions')) await pg.screenshot({ path: `${process.env.SHOTS || '.'}/aeo2-${w}-${p.split('/')[2]}.png` });
  }
  await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
