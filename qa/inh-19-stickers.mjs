// INH-19 stickers: per location, a "before view" frame (sticker just below the trigger line, must be invisible) and "after view" frames,
// plus a deterministic peel frame sequence (paused animation stepped to fixed times). Usage: node qa/inh-19-stickers.mjs <A|B>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const tag = process.argv[2] || 'A';
const base = process.env.BASE || 'http://localhost:4321';
const dir = new URL('./inh-19/stickers/', import.meta.url); mkdirSync(dir, { recursive: true });
const f = (n) => new URL(`${tag}-${n}.png`, dir).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const locs = [['home-band', '/', '.loud__stamp'], ['footer', '/services/codebase-cleanup/', '.foot .in-stamp'], ['freeread-doc', '/free-read/', '.docstack .in-stamp'], ['freeread-inline', '/free-read/', 'p .in-stamp'], ['freeread-side', '/free-read/', '.fr-side .in-stamp']];
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h } }); const p = await c.newPage();
  for (const [name, path, sel] of locs) {
    await p.goto(base + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    const place = (fr) => p.evaluate(([s, fr]) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - innerHeight * fr + r.height / 2, behavior: 'instant' }); }, [sel, fr]);
    await place(0.97); await p.waitForTimeout(900);
    const st = await p.evaluate((s) => { const e = document.querySelector(s); return { in: e.hasAttribute('data-in') || (e.closest('.loud')?.hasAttribute('data-in') ?? false), op: getComputedStyle(e).opacity }; }, sel);
    await p.screenshot({ path: f(`${name}-${w}-0-before-view`) });
    await place(0.5); await p.waitForTimeout(350); await p.screenshot({ path: f(`${name}-${w}-1-0.35s`) });
    await p.waitForTimeout(3200); await p.screenshot({ path: f(`${name}-${w}-2-rest`) });
    console.log(tag, name, w, 'before-view data-in', st.in, 'opacity', st.op, 'overflow-x', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  }
  await c.close();
}
// peel sequence for one sticker (the footer one), stepped deterministically
for (const W of [1440, 390]) {
const c = await b.newContext({ viewport: { width: W, height: 900 }, deviceScaleFactor: 2 }); const p = await c.newPage();
await p.goto(base + '/services/codebase-cleanup/', { waitUntil: 'networkidle' });
await p.evaluate(() => { const e = document.querySelector('.foot .in-stamp'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 500, behavior: 'instant' }); });
await p.waitForFunction(() => document.querySelector('.foot .in-stamp').hasAttribute('data-in'));
const anim = await p.evaluateHandle(() => document.querySelector('.foot .in-stamp').getAnimations()[0]);
await p.evaluate((a) => a.pause(), anim); await p.waitForTimeout(300);
const frames = [];
await p.evaluate(([a]) => { a.currentTime = 820 + (a.effect.getTiming().delay || 0); }, [anim]);
const r0 = await p.locator('.foot .in-stamp').first().boundingBox();
const clip = { x: Math.max(0, r0.x - 40), y: Math.max(0, r0.y - 90), width: r0.width + 90, height: r0.height + 130 };
for (const t of [0, 150, 300, 500, 700, 820]) {
  await p.evaluate(([a, t]) => { a.currentTime = t + (a.effect.getTiming().delay || 0); }, [anim, t]);
  const path = f(`peel-frame-${W}-t${t}`); await p.screenshot({ path, clip }); frames.push(path);
}
await c.close(); const sharp = (await import('sharp')).default;
const ims = await Promise.all(frames.map(async (fp) => { const bf = await sharp(fp).resize({ width: 340 }).png().toBuffer(); return { bf, m: await sharp(bf).metadata() }; }));
let x = 0; const H = Math.max(...ims.map((i) => i.m.height));
await sharp({ create: { width: ims.reduce((a, i) => a + i.m.width + 6, 0), height: H, channels: 3, background: '#888' } }).composite(ims.map((i) => { const o = { input: i.bf, left: x, top: 0 }; x += i.m.width + 6; return o; })).png().toFile(f(`peel-sequence-contact-${W}`));
}
await b.close();
