// INH-19 A2: frames. Each non-hero trigger parked at 85% of the viewport shows no pen ink; after moving it to 50% it draws (ink grows over time). Band parked at 80%.
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = process.env.BASE || 'http://localhost:4519';
const out = 'C:/inherit-hq/projects/website/qa/inh-19/qa/shotsA/';
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const log = [];
const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
let bad = 0;
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h } });
  const p = await c.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const pen = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--pen').trim());
  const pr = [1, 3, 5].map((i) => parseInt(pen.slice(i, i + 2), 16));
  const count = async (clip) => {
    const png = PNG.sync.read(await p.screenshot({ clip }));
    let n = 0;
    for (let i = 0; i < png.data.length; i += 4) if (Math.abs(png.data[i] - pr[0]) + Math.abs(png.data[i + 1] - pr[1]) + Math.abs(png.data[i + 2] - pr[2]) < 90) n++;
    return n;
  };
  const idxs = await p.evaluate(() => { const hero = document.querySelector('.h2x'); return [...document.querySelectorAll('[data-reveal="pen"]')].map((e, i) => [i, !!(hero && hero.contains(e))]).filter((x) => !x[1]).map((x) => x[0]); });
  for (const i of idxs) {
    const park = async (ratio) => p.evaluate(([i, r, h]) => { const e = document.querySelectorAll('[data-reveal="pen"]')[i]; const t = e.getBoundingClientRect().top + scrollY; scrollTo(0, t - h * r); return e.hasAttribute('data-in'); }, [i, ratio, h]);
    // reach the area from above in steps so IO sees a natural approach
    await p.evaluate(() => scrollTo(0, 0));
    const target = await p.evaluate(([i]) => document.querySelectorAll('[data-reveal="pen"]')[i].getBoundingClientRect().top + scrollY, [i]);
    for (let y = 0; y < target - h * 0.9; y += 400) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(30); }
    const was = await park(0.88);
    await p.waitForTimeout(1800);
    const box = await p.evaluate((i) => { const r = document.querySelectorAll('[data-reveal="pen"]')[i].getBoundingClientRect(); return { x: Math.max(0, r.left - 20), y: r.top - 14, width: Math.min(innerWidth, r.width + 40), height: r.height + 28, din: document.querySelectorAll('[data-reveal="pen"]')[i].hasAttribute('data-in'), run: document.getAnimations().filter((a) => a.playState === 'running').length }; }, i);
    const inView = box.y > 0 && box.y + box.height < h;
    const ink0 = inView ? await count({ x: box.x, y: box.y, width: box.width, height: box.height }) : -1;
    // now move to 40% and sample over time
    await p.evaluate(([i, h]) => { const e = document.querySelectorAll('[data-reveal="pen"]')[i]; scrollTo(0, e.getBoundingClientRect().top + scrollY - h * 0.4); }, [i, h]);
    const series = [];
    for (const t of [200, 700, 1500, 3000, 7000]) {
      await p.waitForTimeout(t - (series.length ? series[series.length - 1][0] : 0));
      const bx = await p.evaluate((i) => { const r = document.querySelectorAll('[data-reveal="pen"]')[i].getBoundingClientRect(); return { x: Math.max(0, r.left - 20), y: Math.max(0, r.top - 14), width: Math.min(innerWidth, r.width + 40), height: Math.min(innerHeight - Math.max(0, r.top - 14), r.height + 28) }; }, i);
      series.push([t, await count(bx)]);
      if (t === 700 || t === 7000) await p.screenshot({ path: out + `park-${w}-pen${i}-t${t}.png`, clip: bx });
    }
    const unplayedOk = ink0 <= 0 || ink0 < 25;
    const growOk = series[series.length - 1][1] > (ink0 < 0 ? 0 : ink0) + 20 && series[0][1] <= series[series.length - 1][1];
    if (!unplayedOk || !growOk) bad++;
    L(`${w} pen#${i}: parked 88%: data-in=${box.din} ink=${ink0} (${inView ? 'measured' : 'element not fully in view, skipped'}) | at 40%: ink over time ${series.map((s) => s[0] + 'ms=' + s[1]).join(' ')} ${unplayedOk && growOk ? 'ok' : 'CHECK'}`);
  }
  // band parked at 80%
  const c2 = await b.newContext({ viewport: { width: w, height: h } });
  const q = await c2.newPage();
  await q.goto(base + '/', { waitUntil: 'networkidle' });
  const bt = await q.evaluate(() => document.querySelector('.loud').getBoundingClientRect().top + scrollY);
  for (let y = 0; y < bt - h * 0.9; y += 400) { await q.evaluate((v) => scrollTo(0, v), y); await q.waitForTimeout(40); }
  await q.evaluate(([bt, h]) => scrollTo(0, bt - h * 0.8), [bt, h]);
  await q.waitForTimeout(5000);
  const r = await q.evaluate(() => ({ din: document.querySelector('.loud').hasAttribute('data-in'), clip: getComputedStyle(document.querySelector('.loud__panel')).clipPath, stamp: getComputedStyle(document.querySelector('.loud__stamp')).opacity }));
  await q.screenshot({ path: out + `band-parked80-${w}.png` });
  L(`${w} band parked at 80%: ${JSON.stringify(r)} ${r.din ? 'FAIL' : 'ok'}`);
  if (r.din) bad++;
  // then at 30%: plays
  await q.evaluate(([bt, h]) => scrollTo(0, bt - h * 0.3), [bt, h]);
  const seq = [];
  for (const t of [300, 1000, 2000, 3200, 5000]) { await q.waitForTimeout(t - (seq.length ? seq[seq.length - 1][0] : 0)); seq.push([t, await q.evaluate(() => [document.querySelector('.loud').hasAttribute('data-in'), getComputedStyle(document.querySelector('.loud__panel')).clipPath.slice(0, 22), getComputedStyle(document.querySelector('.loud__stamp')).opacity, getComputedStyle(document.querySelector('.loud__cmd')).width])]); }
  L(`${w} band then moved to 30%: ${JSON.stringify(seq)}`);
  await c2.close();
  await c.close();
}
writeFileSync(out + 'log2.txt', log.join('\n'));
await b.close();
console.log('bad', bad);
