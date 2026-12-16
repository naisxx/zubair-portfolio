// fix 3: syntax colours, contrast, no red/orange, struck/added/muted, counter sync
import { chromium } from 'playwright'; import { writeFileSync, mkdirSync } from 'node:fs';
const base = 'http://localhost:4519'; const out = 'C:/inherit-hq/projects/website/qa/inh-19/qa/reg-shots3/'; mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const fn = (which) => {
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (m) { const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; } const m2 = c.match(/color\(srgb ([^)]+)\)/); if (m2) { const p = m2[1].split(/[\s/]+/).map(Number); return [p[0]*255, p[1]*255, p[2]*255, p[3] ?? 1]; } return [0,0,0,0]; };
  const over = (f, b) => [f[0]*f[3]+b[0]*(1-f[3]), f[1]*f[3]+b[1]*(1-f[3]), f[2]*f[3]+b[2]*(1-f[3]), 1];
  const bgOf = el => { const chain = []; for (let e = el; e; e = e.parentElement) { chain.push(getComputedStyle(e).backgroundColor); } let bg = [255,255,255,1]; for (const c of chain.reverse()) { const p = parse(c); if (p[3] > 0) bg = over(p, bg); } return bg; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const hue = c => { const [r,g,b] = c.map(v => v/255); const mx = Math.max(r,g,b), mn = Math.min(r,g,b); if (mx === mn) return -1; const d = mx-mn; let h = mx===r ? ((g-b)/d)%6 : mx===g ? (b-r)/d+2 : (r-g)/d+4; return Math.round(((h*60)+360)%360); };
  const rows = [];
  const scan = (root, panel) => root.querySelectorAll('[class^="tk-"], .cl__t, .cl__n, .in-code__ln i, .in-code__ln b, .in-code__ln > span').forEach(el => {
    if (el.matches('.in-code__ln > span') && el.querySelector('[class^=tk-]')) { /* untokenised text lives in container; measure only if has own text */ }
    const own = [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()); if (!own) return;
    const cs = getComputedStyle(el); const fg = parse(cs.color); const op = +cs.opacity || 1; let eff = fg.slice(); // opacity of ancestors too
    let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
    const bg = bgOf(el); const fgc = over([fg[0], fg[1], fg[2], fg[3] * o], bg);
    const row = el.closest('.cl__ln, .in-code__ln');
    if (o < 0.99) return; rows.push({ panel, cls: el.className.toString().split(' ')[0] || el.tagName, rowCls: row ? row.className.replace(/\s+/g, ' ') : '', text: el.textContent.slice(0, 18), fg: fgc.map(Math.round).join(','), bg: bg.map(Math.round).join(','), cr: +cr(fgc, bg).toFixed(2), hue: hue(fgc), sat: Math.max(...fgc.slice(0,3)) - Math.min(...fgc.slice(0,3)), deco: cs.textDecorationLine, style: cs.fontStyle });
  });
  if (which === 'cl') scan(document.querySelector('.cl__code'), 'cleanup'); else scan(document.querySelector('.in-code pre'), 'oss');
  const pen = getComputedStyle(document.documentElement).getPropertyValue('--pen').trim();
  return { rows, pen };
};
for (const theme of ['light', 'dark']) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme })).newPage();
  await p.addInitScript(t => localStorage.setItem('inherit-theme', t), theme);
  await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
  await p.evaluate(() => { document.querySelector('.cl__code').scrollIntoView(); }); await p.waitForTimeout(300);
  // set cleanup in final state so struck lines are present? measure at initial (p=0) and mid-scrub
  const states = [];
  const cl = await p.evaluate(() => { const s = document.querySelector('.cl'); return { top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight }; });
  const seen = new Map();
  for (const f of [0.0, 0.3, 0.5, 0.7, 1.0]) {
    await p.evaluate(([t, h, f]) => scrollTo(0, t + (h - 780 - 64) * f), [cl.top, cl.h, f]); await p.waitForTimeout(500);
    const r = await p.evaluate(fn, 'cl');
    for (const x of r.rows) { const k = [x.panel, x.cls, x.rowCls.replace(/ is-struck/, '') + (x.rowCls.includes('struck') ? ' STRUCK' : '')].join('|'); const prev = seen.get(k); if (!prev || x.cr < prev.cr) seen.set(k, x); }
    if (f === 0.5) await (await p.$('.cl__stage')).screenshot({ path: out + `cleanup-${theme}-mid.png` });
    if (f === 0) await (await p.$('.cl__stage')).screenshot({ path: out + `cleanup-${theme}-start.png` });
    if (f === 1) await (await p.$('.cl__stage')).screenshot({ path: out + `cleanup-${theme}-end.png` });
    L(`${theme} p=${f} pen=${r.pen}`);
  }
  await (await p.$('.in-code')).scrollIntoViewIfNeeded(); await p.waitForTimeout(2500); { const r = await p.evaluate(fn, 'oss'); for (const x of r.rows) { const k = [x.panel, x.cls, x.rowCls].join('|'); const prev = seen.get(k); if (!prev || x.cr < prev.cr) seen.set(k, x); } } await (await p.$('.in-code')).screenshot({ path: out + `oss-${theme}.png` });
  L(`--- ${theme} (min contrast per token/row type; flags <4.5)`);
  for (const x of [...seen.values()].sort((a, b) => a.panel.localeCompare(b.panel) || a.cls.localeCompare(b.cls))) L(`${x.cr < 4.5 ? 'LOW ' : 'ok  '} ${x.panel} ${x.cls} [${x.rowCls}] "${x.text}" fg=${x.fg} bg=${x.bg} CR=${x.cr} hue=${x.hue} deco=${x.deco} ${x.style}`);
  await p.close();
}
writeFileSync(out + 'contrast-log.txt', log.join('\n')); await b.close();
