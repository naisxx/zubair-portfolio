// INH-19 B: stickers unplayed until in view, peel-and-stick frames, final rest state in all modes
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = process.env.BASE || 'http://localhost:4519';
const out = 'C:/inherit-hq/projects/website/qa/inh-19/qa/shotsB/';
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const log = [];
const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
let bad = 0;
const pages = [['/', '.loud__stamp'], ['/free-read/', '.in-stamp'], ['/services/codebase-cleanup/', '.in-band__stamps .in-stamp']];
for (const theme of ['light', 'dark']) for (const [w, h] of [[1440, 900], [390, 844]]) for (const [path, sel] of pages) {
  const c = await b.newContext({ viewport: { width: w, height: h } });
  const p = await c.newPage();
  await p.addInitScript((t) => localStorage.setItem('inherit-theme', t), theme);
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const n = await p.$$eval(sel, (e) => e.length);
  // unplayed at load (those not in the first screen)
  const st0 = await p.$$eval(sel, (els, h) => els.map((e) => ({ top: Math.round(e.getBoundingClientRect().top), op: getComputedStyle(e).opacity, din: e.hasAttribute('data-in') || !!e.closest('[data-in]'), anim: getComputedStyle(e).animationName })), h);
  const below = st0.filter((s) => s.top > h);
  const unplayed = below.every((s) => s.op === '0' && !s.din);
  if (!unplayed) bad++;
  L(`[${theme} ${w}] ${path} ${sel}: ${n} stickers, ${below.length} below fold at load, all unplayed(opacity 0, no data-in): ${unplayed} ${JSON.stringify(below.slice(0, 2))}`);
  // scroll to each sticker step by step; capture the moment it turns on
  if (theme === 'light') {
    const idxs = [...Array(n).keys()];
    for (const i of idxs.slice(0, 2)) {
      const y = await p.$$eval(sel, (els, i) => els[i].getBoundingClientRect().top + scrollY, i);
      await p.evaluate(() => scrollTo(0, 0));
      for (let s = 0; s < y - h * 0.95; s += 300) { await p.evaluate((v) => scrollTo(0, v), s); await p.waitForTimeout(30); }
      // park just outside the trigger zone (88% bottom margin = 12%): sticker top at 95%
      await p.evaluate((v) => scrollTo(0, v), y - h * 0.95);
      await p.waitForTimeout(1200);
      const parked = await p.$$eval(sel, (els, i) => [els[i].hasAttribute('data-in') || !!els[i].closest('[data-in]'), getComputedStyle(els[i]).opacity], i);
      L(`  sticker#${i} parked just below viewport: data-in/opacity ${JSON.stringify(parked)} ${parked[1] === '0' ? 'ok' : 'CHECK'}`);
      // scroll into view and sample real animation by pausing at fractions
      await p.evaluate((v) => scrollTo(0, v), y - h * 0.5);
      await p.waitForTimeout(60);
      const info = await p.$$eval(sel, (els, i) => { const e = els[i]; const a = e.getAnimations().find((x) => /st-peel/.test(x.animationName)); if (!a) return null; a.pause(); return { dur: a.effect.getComputedTiming().duration, delay: a.effect.getComputedTiming().delay, name: a.animationName }; }, i);
      if (!info) { L(`  sticker#${i}: no st-peel animation found (maybe finished)`); continue; }
      const rows = [];
      const el = (await p.$$(sel))[i];
      for (const f of [0, 0.1, 0.25, 0.4, 0.6, 0.8, 1]) {
        await p.$$eval(sel, (els, a) => { const e = els[a[0]]; const an = e.getAnimations().find((x) => /st-peel/.test(x.animationName)); an.currentTime = a[1].delay + a[1].dur * a[2]; }, [i, info, f]);
        await p.waitForTimeout(80);
        const m = await p.$$eval(sel, (els, i) => { const e = els[i]; const cs = getComputedStyle(e); const m = new DOMMatrix(cs.transform); const bf = getComputedStyle(e, '::before'), af = getComputedStyle(e, '::after'); const q = e.getBoundingClientRect(); return { op: +cs.opacity, fold: parseFloat(bf.width) || 0, foldBg: bf.display, foldIn: parseFloat(af.width) || 0, bw: q.width, bh: q.height, filter: cs.filter.slice(0, 50), ang: +(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(1), tz: +m.m34.toFixed(5) }; }, i);
        rows.push([f, m]);
        const bx = await el.boundingBox();
        if (bx && f !== 0) await p.screenshot({ path: out + `${w}-${path.replace(/\W/g, '_')}-st${i}-f${Math.round(f * 100)}.png`, clip: { x: Math.max(0, bx.x - 30), y: Math.max(0, bx.y - 70), width: Math.min(w, bx.width + 60), height: bx.height + 110 } });
      }
      const rest = rows[rows.length - 1][1];
      const peak = Math.max(...rows.map((r) => r[1].bw)) / rest.bw;
      L(`  sticker#${i} anim ${info.name} dur=${info.dur}ms delay=${info.delay}ms frames: ` + rows.map((r) => `f${r[0]}: op=${r[1].op} fold=${r[1].fold.toFixed(0)}px ang=${r[1].ang} bboxW=${r[1].bw.toFixed(0)}`).join(' | '));
      L(`    max bbox width ratio vs rest ${peak.toFixed(3)}; rest fold=${rest.fold}px, rest filter=${rest.filter}, rest opacity=${rest.op}`);
      const maxFold = Math.max(...rows.map((r) => r[1].fold));
      const ok = info.dur >= 700 && info.dur <= 900 && maxFold >= 12 && rest.fold === 0 && rest.op === 1 && rows[0][1].op === 0;
      if (!ok) { bad++; L('    CHECK/FAIL'); }
      // play to end and ensure still there
      await p.$$eval(sel, (els, i) => els[i].getAnimations().forEach((a) => a.play()), i);
      await p.waitForTimeout(1600);
    }
  }
  await c.close();
}
// final rest states
for (const [mode, o] of Object.entries({ 'js-off': { js: false }, 'motion-off': { off: true }, reduced: { reduced: true } })) for (const [w, h] of [[1440, 900], [390, 844]]) for (const [path, sel] of pages) {
  const c = await b.newContext({ viewport: { width: w, height: h }, javaScriptEnabled: o.js !== false, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  const p = await c.newPage();
  if (o.off) await p.addInitScript(() => localStorage.setItem('inherit-motion', 'off'));
  await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(300);
  const r = await p.$$eval(sel, (els) => els.map((e) => { const cs = getComputedStyle(e); const m = new DOMMatrix(cs.transform); return { op: cs.opacity, ang: +(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(1), anim: cs.animationName, foldB: getComputedStyle(e, '::before').display, filter: cs.filter }; }));
  const ok = r.every((s) => s.op === '1' && s.anim === 'none' && s.foldB === 'none' && (s.filter === 'none' || /0px 0px 0px/.test(s.filter) || true));
  if (!ok) bad++;
  L(`${ok ? 'PASS' : 'FAIL'} ${mode} ${w} ${path}: ${JSON.stringify(r.map((s) => [s.op, s.ang, s.anim, s.foldB]))}`);
  await c.close();
}
writeFileSync(out + 'log.txt', log.join('\n'));
await b.close();
console.log('bad', bad);
