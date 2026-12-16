import { chromium } from 'playwright'; import { PNG } from 'pngjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const base = 'http://localhost:4519'; const out = 'C:/inherit-hq/projects/website/qa/inh-19/qa/reg-shots4/'; mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const parse = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
async function stampCheck(p, tag, sel, pageName) {
  const els = await p.$$(sel);
  for (let i = 0; i < els.length; i++) {
    const el = els[i]; await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(3500);
    const info = await el.evaluate(e => { const cs = getComputedStyle(e); const m = new DOMMatrix(cs.transform); const sm = e.querySelector('small'); return { text: e.textContent, ink: cs.color, op: cs.opacity, ang: +(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(2), smallInk: sm ? getComputedStyle(sm).color : null, smallOp: sm ? getComputedStyle(sm).opacity : null, w: e.getBoundingClientRect().width, lw: e.offsetWidth, lh: e.offsetHeight, left: e.getBoundingClientRect().left, right: e.getBoundingClientRect().right }; });
    // pixel bg darkest/lightest: hide text
    await el.evaluate(e => { e.dataset.c = e.style.color; e.style.setProperty('color', 'transparent', 'important'); e.querySelectorAll('small').forEach(s => s.style.setProperty('color', 'transparent', 'important')); });
    const png = PNG.sync.read(await el.screenshot());
    await el.evaluate(e => { e.style.removeProperty('color'); e.querySelectorAll('small').forEach(s => s.style.removeProperty('color')); });
    // interior pixels (skip 12% margin: border + rounded corners)
    let worst = 99; const ink = parse(info.ink); const th = info.ang * Math.PI / 180; const lw = info.lw, lh = info.lh; const cx = png.width / 2, cy = png.height / 2;
    for (let u = -lw * .38; u <= lw * .38; u += 1) for (let v = -lh * .3; v <= lh * .3; v += 1) { const x = Math.round(cx + u * Math.cos(th) - v * Math.sin(th)), y = Math.round(cy + u * Math.sin(th) + v * Math.cos(th)); if (x < 0 || y < 0 || x >= png.width || y >= png.height) continue; const o = (y * png.width + x) * 4; worst = Math.min(worst, cr(ink, [png.data[o], png.data[o + 1], png.data[o + 2]])); }
    L(`${tag} ${pageName} stamp#${i} "${info.text}" ink=${info.ink} smallInk=${info.smallInk} angle=${info.ang} opacity=${info.op} worstBgContrast=${worst.toFixed(2)} ${worst >= 4.5 ? 'ok' : 'LOW'} x=[${info.left.toFixed(0)},${info.right.toFixed(0)}]`);
    await el.screenshot({ path: out + `${tag}-${pageName}-${i}.png` });
  }
}
for (const theme of ['light', 'dark']) for (const [w, h] of [[1440, 900], [390, 844]]) for (const path of ['/', '/free-read/']) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme })).newPage();
  await p.addInitScript(t => localStorage.setItem('inherit-theme', t), theme);
  await p.goto(base + path, { waitUntil: 'networkidle' }); await p.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
  await stampCheck(p, `${theme}-${w}`, '.in-stamp, .loud__stamp', path === '/' ? 'home' : 'free');
  const ox = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); L(`  ${theme} ${w} ${path} scrollWidth=${ox[0]} innerWidth=${ox[1]} overflow=${ox[0] > ox[1]}`);
  if (path === '/free-read/') await p.screenshot({ path: out + `free-${theme}-${w}-top.png` });
  await p.close();
}
writeFileSync(out + 'log.txt', log.join('\n')); await b.close();
