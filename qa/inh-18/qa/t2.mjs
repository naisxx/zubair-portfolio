// fix 2: home case cards
import { chromium } from 'playwright'; import { writeFileSync, mkdirSync } from 'node:fs';
const base = 'http://localhost:4518'; const out = 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots2/'; mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const log = [];
for (const theme of ['light', 'dark']) for (const w of [1440, 1024, 768, 390]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.addInitScript(t => localStorage.setItem('inherit-theme', t), theme);
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
  const sec = await p.$('.cards3'); await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => [...document.querySelectorAll('.cards3 [data-case-card]')].map(w => {
    const a = w.querySelector('.in-case'); const q = s => { const e = a.querySelector(s); const r = e.getBoundingClientRect(); return { t: Math.round(r.top * 10) / 10, b: Math.round(r.bottom * 10) / 10, l: Math.round(r.left * 10) / 10 }; };
    const cs = getComputedStyle(a);
    return { h: Math.round(a.getBoundingClientRect().height * 10) / 10, top: Math.round(a.getBoundingClientRect().top * 10) / 10, foot: q('.in-case__foot'), metric: q('.in-case__metric'), label: q('.in-case__metric small'), go: q('.in-case__go'), tab: q('.in-case__tab'), tr: cs.transform, wtr: getComputedStyle(w).transform, tabtr: getComputedStyle(a.querySelector('.in-case__tab')).transform, tabl: a.querySelector('.in-case__tab').getBoundingClientRect().left - a.getBoundingClientRect().left };
  }));
  const rowMode = r.every(x => Math.abs(x.top - r[0].top) < 1);
  const same = (k) => new Set(r.map(x => k(x))).size === 1;
  const res = { w, theme, n: r.length, rowMode, heights: r.map(x => x.h), tabs: r.map(x => Math.round(x.tabl)), noTilt: r.every(x => x.tr === 'none' && x.wtr === 'none' && x.tabtr === 'none') };
  if (rowMode) Object.assign(res, { footTop: same(x => x.foot.t), metricTop: same(x => x.metric.t), goTop: same(x => x.go.t), tabTop: same(x => x.tab.t), equalH: same(x => x.h) });
  else Object.assign(res, { stackedEachEqualW: true, tr: r.map(x => x.tr) });
  const ox = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  res.overflowX = ox;
  console.log(JSON.stringify(res)); log.push(JSON.stringify(res));
  await sec.screenshot({ path: out + `cards-${theme}-${w}.png` });
  await p.close();
}
writeFileSync(out + 'log.txt', log.join('\n')); await b.close();
