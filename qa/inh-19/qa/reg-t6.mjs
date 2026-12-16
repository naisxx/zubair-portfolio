// fix 1 + 5 final states: circles complete (ink + angular coverage) and notes unmasked in JS off / motion off / reduced / motion on
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = 'http://localhost:4519';
const dir = 'C:/inherit-hq/projects/website/qa/inh-19/qa/reg-shots6/';
mkdirSync(dir, { recursive: true });
const b = await chromium.launch();
const log = [];
const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const modes = { 'motion-on': {}, 'js-off': { js: false }, 'motion-off': { off: true }, reduced: { reduced: true } };
const targets = { hero: '.h2x .pen-svg--circle', price: '.in-offer__price .pen-svg--circle', process: '.step--key .pen-svg--circle' };
const ref = {};
for (const theme of ['light', 'dark']) for (const w of [1440, 390]) for (const [mode, o] of Object.entries(modes)) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, javaScriptEnabled: o.js !== false, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  const p = await c.newPage();
  await p.addInitScript((a) => { localStorage.setItem('inherit-theme', a[0]); if (a[1]) localStorage.setItem('inherit-motion', 'off'); }, [theme, !!o.off]);
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const pen = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--pen').trim());
  const pr = [1, 3, 5].map((i) => parseInt(pen.slice(i, i + 2), 16));
  const res = [];
  for (const [name, sel] of Object.entries(targets)) {
    const e = await p.$(sel);
    await e.evaluate((x) => x.scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(o.js === false || o.off || o.reduced ? 500 : 6500);
    const bx = await e.boundingBox();
    const png = PNG.sync.read(await p.screenshot({ clip: { x: bx.x - 4, y: bx.y - 4, width: bx.width + 8, height: bx.height + 8 } }));
    let n = 0; const bins = new Array(36).fill(0); const cx = png.width / 2, cy = png.height / 2;
    for (let y = 0; y < png.height; y++) for (let x = 0; x < png.width; x++) { const i = (y * png.width + x) * 4; if (Math.abs(png.data[i] - pr[0]) + Math.abs(png.data[i + 1] - pr[1]) + Math.abs(png.data[i + 2] - pr[2]) < 90) { n++; bins[Math.floor(((Math.atan2(y - cy, x - cx) + Math.PI) / (2 * Math.PI)) * 36) % 36]++; } }
    const key = `${theme}-${w}-${name}`;
    if (mode === 'motion-on') ref[key] = n;
    const cov = bins.filter(Boolean).length;
    res.push(`${name}: ink=${n} (vs natural ${ref[key]}) bins=${cov}/36 ${cov === 36 && Math.abs(n - ref[key]) / ref[key] < 0.06 ? 'ok' : 'CHECK'}`);
    if (theme === 'light') writeFileSync(dir + `${mode}-${w}-${name}.png`, PNG.sync.write(png));
  }
  const notes = await p.evaluate(() => [...document.querySelectorAll('.pen-note')].map((e) => { const cs = getComputedStyle(e); return [cs.maskImage, cs.clipPath, cs.opacity]; }));
  const noteBad = notes.filter((n) => (n[0] !== 'none') || (n[1] !== 'none') || n[2] !== '1');
  const ox = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  L(`${theme} ${w} ${mode}: ${res.join(' | ')} | notes unmasked/visible ${notes.length - noteBad.length}/${notes.length}${noteBad.length ? ' BAD ' + JSON.stringify(noteBad.slice(0, 2)) : ''} overflow=${ox}`);
  await c.close();
}
writeFileSync(dir + 'log.txt', log.join('\n'));
await b.close();
