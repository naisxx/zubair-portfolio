// fix 5: circles drawn like a pen loop. Pauses the mask animations at fractions and measures the ink.
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = 'http://localhost:4518';
const dir = 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots5/';
mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const log = [];
const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const targets = { hero: '.h2x .pen-svg--circle', price: '.in-offer__price .pen-svg--circle', process: '.step--key .pen-svg--circle' };
for (const theme of ['light', 'dark']) for (const w of [1440, 390]) for (const [name, sel] of Object.entries(targets)) {
  const c = await b.newContext({ viewport: { width: w, height: 900 } });
  const p = await c.newPage();
  await p.addInitScript((t) => localStorage.setItem('inherit-theme', t), theme);
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const svg = await p.$(sel);
  if (!svg) { L('missing', name, w); await c.close(); continue; }
  await svg.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(6500); // let natural animation finish
  const mark = await svg.evaluateHandle((e) => e.parentElement);
  const m = await mark.asElement();
  const box = await svg.boundingBox();
  // pause all animations inside this svg
  const nAnim = await svg.evaluate((e) => { const as = document.getAnimations().filter((a) => e.contains(a.effect.target)); as.forEach((a) => a.pause()); return as.map((a) => [a.effect.target.tagName, a.animationName, a.effect.getComputedTiming().delay, a.effect.getComputedTiming().duration]); });
  if (theme === 'light' && w === 1440) L(name, 'animations in svg:', JSON.stringify(nAnim));
  const frames = [];
  const set = async (ms) => { await svg.evaluate((e, ms) => { document.getAnimations().filter((a) => e.contains(a.effect.target)).forEach((a) => { a.currentTime = ms; }); }, ms); await p.waitForTimeout(60); };
  const clip = { x: Math.max(0, box.x - 6), y: Math.max(0, box.y - 6), width: box.width + 12, height: box.height + 12 };
  // read pen colour to detect ink
  const pen = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--pen').trim());
  const hex = pen.replace('#', ''); const pr = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let base0 = null;
  const analyse = async (ms) => {
    await set(ms);
    const png = PNG.sync.read(await p.screenshot({ clip }));
    if (ms === 0) { base0 = png; }
    let n = 0; const cx = png.width / 2, cy = png.height / 2; const bins = new Array(36).fill(0); let minx = 1e9, maxx = -1;
    for (let y = 0; y < png.height; y++) for (let x = 0; x < png.width; x++) { const o = (y * png.width + x) * 4; const d = Math.abs(png.data[o] - pr[0]) + Math.abs(png.data[o + 1] - pr[1]) + Math.abs(png.data[o + 2] - pr[2]); const d0 = base0 ? Math.abs(png.data[o] - base0.data[o]) + Math.abs(png.data[o + 1] - base0.data[o + 1]) + Math.abs(png.data[o + 2] - base0.data[o + 2]) : 0; if (d < 160 && d0 > 60) { n++; const a = Math.atan2(y - cy, x - cx); bins[Math.floor(((a + Math.PI) / (2 * Math.PI)) * 36) % 36]++; minx = Math.min(minx, x); maxx = Math.max(maxx, x); } }
    return { ms, ink: n, bins, minx, maxx, png };
  };
  const t1 = nAnim[0][2], d1 = nAnim[0][3], t2 = nAnim[1][2], d2 = nAnim[1][3];
  await analyse(0);
  const out = [];
  const sched = [[0.1, t1 + d1 * 0.1], [0.2, t1 + d1 * 0.2], [0.35, t1 + d1 * 0.35], [0.5, t1 + d1 * 0.5], [0.65, t1 + d1 * 0.65], [0.8, t1 + d1 * 0.8], [1, t1 + d1], ['p2', t2 + d2 * 0.5], ['end', t2 + d2 + 100]];
  for (const [f, ms0] of sched) {
    const r = await analyse(Math.round(ms0));
    const covered = r.bins.map((v) => (v > 0 ? 1 : 0));
    // count contiguous runs on circular bins
    let runs = 0; for (let i = 0; i < 36; i++) if (covered[i] && !covered[(i + 35) % 36]) runs++;
    if (!runs && covered.every(Boolean)) runs = 1;
    out.push({ f, ms: r.ms, ink: r.ink, bins: covered.reduce((a, v) => a + v, 0), runs, xspan: r.maxx - r.minx });
    if (theme === 'light' && w === 1440) writeFileSync(dir + `${name}-${w}-${theme}-f${Math.round(f * 100)}.png`, PNG.sync.write(r.png));
  }
  L(`${theme} ${w} ${name}: ` + out.map((o) => `f${o.f}: ink=${o.ink} bins=${o.bins}/36 runs=${o.runs} xspan=${o.xspan}`).join(' | '));
  await c.close();
}
writeFileSync(dir + 'log.txt', log.join('\n'));
await b.close();
