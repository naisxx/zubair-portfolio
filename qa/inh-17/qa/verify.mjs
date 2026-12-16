// QA verification for INH-17 (independent). Usage: node verify.mjs http://127.0.0.1:4517
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.argv[2] || 'http://127.0.0.1:4517';
const OUT = new URL('./shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
fs.mkdirSync(OUT, { recursive: true });
const res = {};
const b = await chromium.launch();
const ext = new Set();
const mk = async (opts = {}) => {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const p = await ctx.newPage();
  p.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) ext.add(u); });
  return [ctx, p];
};
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m); return +((x + 0.05) / (y + 0.05)).toFixed(2); };

// ---- 1. Hero sequence (motion on, 1440)
{
  const [ctx, p] = await mk();
  await p.goto(BASE + '/', { waitUntil: 'load' });
  await p.waitForTimeout(100);
  const anims = await p.evaluate(() => {
    const hero = document.querySelector('.h2x__grid');
    return document.getAnimations().filter((a) => hero.contains(a.effect?.target) && /pen/.test(a.animationName || '')).map((a) => {
      const t = a.effect.target; const cs = a.effect.getTiming();
      const txt = (t.closest('.pen-note, .pen-wrap, span, li, h1, p')?.textContent || '').trim().slice(0, 30);
      return { name: a.animationName, delay: cs.delay, dur: cs.duration, cls: (t.closest('[class]')?.className?.baseVal ?? t.className ?? '').toString().slice(0, 30), txt };
    });
  });
  anims.sort((a, c) => a.delay - c.delay);
  res.heroSequence = anims;
  // sample progress: at ~2.5s the strike must be drawn but underline circle ticks not yet
  const sample = async (ms) => { await p.waitForTimeout(ms); return p.evaluate(() => document.getAnimations().filter((a) => /pen/.test(a.animationName || '')).map((a) => [a.animationName, Math.round(a.effect.getTiming().delay), +(a.effect.getComputedTiming().progress ?? 0).toFixed(2)])); };
  await p.waitForTimeout(500);
  await p.screenshot({ path: OUT + 'hero-t1.png' });
  await p.waitForTimeout(3000);
  await p.screenshot({ path: OUT + 'hero-t2.png' });
  await p.waitForTimeout(4000);
  await p.screenshot({ path: OUT + 'hero-end.png' });
  res.heroEndAnimsRunning = await p.evaluate(() => document.getAnimations().filter((a) => /pen/.test(a.animationName || '') && a.playState === 'running').length);
  await ctx.close();
}

// ---- 2. pen marks once on view (each pen section data-in only after intersect; not replayed)
{
  const [ctx, p] = await mk();
  await p.goto(BASE + '/', { waitUntil: 'load' });
  const secs = await p.evaluate(() => [...document.querySelectorAll('[data-reveal="pen"]')].map((e, i) => ({ i, top: Math.round(e.getBoundingClientRect().top + scrollY), inView: e.hasAttribute('data-in') })));
  res.penSectionsInitial = secs;
  const target = secs.find((s) => s.top > 2000);
  await p.evaluate((t) => scrollTo(0, t - 200), target.top);
  await p.waitForTimeout(300);
  const after = await p.evaluate((i) => document.querySelectorAll('[data-reveal="pen"]')[i].hasAttribute('data-in'), target.i);
  // count animation restarts: scroll away and back, check animations list for that element
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1800);
  await p.evaluate((t) => scrollTo(0, t - 200), target.top); await p.waitForTimeout(200);
  const replay = await p.evaluate((i) => { const e = document.querySelectorAll('[data-reveal="pen"]')[i]; return document.getAnimations().filter((a) => e.contains(a.effect?.target) && /pen/.test(a.animationName || '') && a.currentTime < 150 && a.playState === 'running').length; }, target.i);
  res.penOnce = { markedWhenScrolledTo: after, restartedOnReturn: replay };
  await ctx.close();
}

// ---- 3. Cleanup pinned at several scroll positions, desktop motion on
{
  const [ctx, p] = await mk();
  await p.goto(BASE + '/', { waitUntil: 'load' });
  const geo = await p.evaluate(() => { const s = document.querySelector('[data-scrub="clean"]'); const r = s.getBoundingClientRect(); return { top: r.top + scrollY, h: s.offsetHeight, stageH: s.querySelector('.cl__stage').offsetHeight, pos: getComputedStyle(s.querySelector('.cl__stage')).position, stickyTop: getComputedStyle(s.querySelector('.cl__stage')).top }; });
  res.cleanupGeo = geo;
  const rows = [];
  let prevCount = Infinity;
  const ps = [-0.05, 0, 0.1, 0.25, 0.4, 0.5, 0.65, 0.8, 0.9, 0.95, 1, 1.1];
  for (const pr of ps) {
    const y = geo.top - 64 + pr * (geo.h - 780);
    await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(250);
    const s = await p.evaluate(() => {
      const sec = document.querySelector('[data-scrub="clean"]');
      const q = (k) => sec.querySelector(`[data-cl="${k}"]`);
      const stage = sec.querySelector('.cl__stage').getBoundingClientRect();
      const lines = [...sec.querySelectorAll('.cl__ln')];
      const vis = lines.filter((l) => parseFloat(getComputedStyle(l).height) > 2 && parseFloat(getComputedStyle(l).opacity) > 0.05);
      const nums = vis.map((l) => l.querySelector('.cl__n').textContent).filter(Boolean);
      const struck = lines.filter((l) => l.classList.contains('is-struck')).length;
      const w = q('bar').style.width;
      return { count: q('count').textContent, bar: w, day: q('day').textContent, removed: q('removed').textContent, stageTop: Math.round(stage.top), visibleRows: vis.length, numbered: nums.length, lastNum: nums.at(-1), seqOK: nums.every((n, i) => +n === i + 1), struck, scrollY: Math.round(scrollY) };
    });
    const c = +s.count.replace(/,/g, ''); s.monotonic = c <= prevCount; prevCount = c; s.p = pr; rows.push(s);
    if ([0, 0.5, 1].includes(pr)) await p.screenshot({ path: OUT + `cleanup-p${pr}.png` });
  }
  res.cleanupRows = rows;
  await ctx.close();
}

// ---- 4. Band: sequence + CTA contrast
{
  const [ctx, p] = await mk();
  await p.goto(BASE + '/', { waitUntil: 'load' });
  const top = await p.evaluate(() => document.querySelector('.loud').getBoundingClientRect().top + scrollY);
  await p.evaluate((t) => scrollTo(0, t - 500), top); await p.waitForTimeout(100);
  const tl = [];
  const t0 = Date.now();
  for (const ms of [200, 700, 1300, 1900, 2300, 2700, 3500, 5000]) {
    await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    tl.push(await p.evaluate((ms) => {
      const q = (s) => document.querySelector(s);
      const panel = q('.loud__panel'); const words = [...document.querySelectorAll('.loud__words span')].map((e) => +getComputedStyle(e).opacity.slice(0, 4));
      return { ms, inAttr: q('.loud').hasAttribute('data-in'), clip: getComputedStyle(panel).clipPath.slice(0, 22), words, cmdW: Math.round(q('.loud__cmd').getBoundingClientRect().width), cmdClipW: getComputedStyle(q('.loud__cmd')).width, stamp: getComputedStyle(q('.loud__stamp')).transform.slice(0, 30), stampOp: getComputedStyle(q('.loud__stamp')).opacity };
    }, ms));
    if (ms === 1300) await p.screenshot({ path: OUT + 'band-1300.png' });
  }
  res.bandTimeline = tl;
  await p.waitForTimeout(500);
  await p.screenshot({ path: OUT + 'band-end.png' });
  res.cta = await p.evaluate(() => { const a = document.querySelector('.loud__cta'); const cs = getComputedStyle(a); const i = getComputedStyle(a.querySelector('i')); return { color: cs.color, bg: cs.backgroundColor, iColor: i.color, iBg: i.backgroundColor, h: Math.round(a.getBoundingClientRect().height) }; });
  const parse = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
  res.ctaContrast = { label: ratio(parse(res.cta.color), parse(res.cta.bg)), arrow: ratio(parse(res.cta.iColor), parse(res.cta.iBg)) };
  const cols = await p.evaluate(() => { const g = (s) => getComputedStyle(document.querySelector(s)); return { bg: g('.loud__panel').backgroundColor, words: g('.loud__words').color, body: g('.loud__body').color, promises: g('.loud__promises li').color, stampC: g('.loud__stamp').color, stampB: g('.loud__stamp').backgroundColor }; });
  res.bandColors = cols;
  res.bandContrast = { words: ratio(parse(cols.words), parse(cols.bg)), body: ratio(parse(cols.body), parse(cols.bg)), promises: ratio(parse(cols.promises), parse(cols.bg)), stamp: ratio(parse(cols.stampC), parse(cols.stampB)) };
  await ctx.close();
}

// ---- 5. Final states: motion off (toggle), reduced motion, JS off; 1440 and 390
const finalCheck = async (p, label) => {
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const hidden = [];
    document.querySelectorAll('[data-reveal], .pen-svg path, .pen-svg, .pen-note, .loud__words span, .loud__stamp, .loud__cmd, .cl__ln').forEach((e) => {
      const cs = getComputedStyle(e);
      if (+cs.opacity < 0.99 && !e.classList.contains('cl__ln--gone')) hidden.push([e.className?.baseVal ?? e.className, 'opacity ' + cs.opacity]);
      if (cs.clipPath !== 'none' && cs.clipPath !== '' && !/inset\(-/.test(cs.clipPath) && !e.classList.contains('cl__ln--gone')) hidden.push([e.className?.baseVal ?? e.className, cs.clipPath]);
      if (e.matches('.pen-svg path') && cs.strokeDashoffset !== '0px' && cs.strokeDashoffset !== '0') hidden.push(['path', 'dashoffset ' + cs.strokeDashoffset]);
    });
    const sec = document.querySelector('[data-scrub="clean"]'); const q = (k) => sec.querySelector(`[data-cl="${k}"]`);
    const stage = getComputedStyle(sec.querySelector('.cl__stage'));
    const goneVisible = [...sec.querySelectorAll('.cl__ln--gone')].filter((l) => l.getBoundingClientRect().height > 1 && getComputedStyle(l).display !== 'none').length;
    return { hidden: hidden.slice(0, 8), hiddenCount: hidden.length, count: q('count').textContent, bar: q('bar').style.width, day: q('day').textContent, removed: q('removed').textContent, stagePos: stage.position, secH: sec.offsetHeight, goneVisible, bandPanelClip: getComputedStyle(document.querySelector('.loud__panel')).clipPath, wordsOp: [...document.querySelectorAll('.loud__words span')].map((e) => getComputedStyle(e).opacity), stampOp: getComputedStyle(document.querySelector('.loud__stamp')).opacity, stampTf: getComputedStyle(document.querySelector('.loud__stamp')).transform, cmdW: Math.round(document.querySelector('.loud__cmd').getBoundingClientRect().width), overflowX: document.documentElement.scrollWidth - innerWidth };
  });
  return r;
};
res.final = {};
for (const w of [1440, 390]) {
  // motion off via header toggle
  let [ctx, p] = await mk({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
  await p.goto(BASE + '/', { waitUntil: 'load' });
  await p.evaluate(() => { document.documentElement.classList.add('in-motion-off'); });
  const btn = p.locator('[data-motion-toggle]:visible').first();
  // use real toggle: reset first
  await p.evaluate(() => localStorage.setItem('inherit-motion', 'off'));
  await p.reload({ waitUntil: 'load' });
  res.final[`motionOff-${w}`] = await finalCheck(p, 'motion off');
  await p.screenshot({ path: OUT + `motionoff-${w}-full.png`, fullPage: true });
  await ctx.close();
  [ctx, p] = await mk({ viewport: { width: w, height: w === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
  await p.goto(BASE + '/', { waitUntil: 'load' });
  res.final[`reduced-${w}`] = await finalCheck(p, 'reduced');
  await p.screenshot({ path: OUT + `reduced-${w}-full.png`, fullPage: true });
  await ctx.close();
  [ctx, p] = await mk({ viewport: { width: w, height: w === 390 ? 844 : 900 }, javaScriptEnabled: false });
  await p.goto(BASE + '/', { waitUntil: 'load' });
  res.final[`jsOff-${w}`] = await finalCheck(p, 'js off');
  await p.screenshot({ path: OUT + `jsoff-${w}-full.png`, fullPage: true });
  await ctx.close();
}

// ---- 6. 390: clipping and pinning
{
  const [ctx, p] = await mk({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.goto(BASE + '/', { waitUntil: 'load' });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
  await p.waitForTimeout(1500);
  res.phone = await p.evaluate(() => {
    const W = innerWidth; const bad = [];
    document.querySelectorAll('main *, footer *, header *').forEach((e) => {
      if (e.closest('svg') && !e.matches('svg')) return;
      if (e.closest('.in-marquee, .oss, .cl__code, .in-diffhead')) return;
      const r = e.getBoundingClientRect(); if (r.width === 0) return;
      if (r.right > W + 1 || r.left < -1) bad.push((e.className?.baseVal ?? e.className ?? e.tagName).toString().slice(0, 40) + ' ' + Math.round(r.left) + '-' + Math.round(r.right));
    });
    // clipped text: scrollWidth > clientWidth with overflow hidden
    const clipped = [...document.querySelectorAll('main *')].filter((e) => { const cs = getComputedStyle(e); return /hidden|clip/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && !e.closest('.in-marquee'); }).map((e) => e.className?.toString().slice(0, 40));
    const stage = getComputedStyle(document.querySelector('.cl__stage'));
    const sec = document.querySelector('[data-scrub="clean"]');
    return { overflowX: document.documentElement.scrollWidth - innerWidth, offscreen: bad.slice(0, 10), clipped, stagePos: stage.position, secH: sec.offsetHeight, count: sec.querySelector('[data-cl="count"]').textContent };
  });
  // pinning check: stage top while scrolling through the section
  const t = await p.evaluate(() => document.querySelector('[data-scrub="clean"]').getBoundingClientRect().top + scrollY);
  const tops = [];
  for (const d of [0, 200, 400]) { await p.evaluate((y) => scrollTo(0, y), t + d); await p.waitForTimeout(150); tops.push(await p.evaluate(() => Math.round(document.querySelector('.cl__stage').getBoundingClientRect().top))); }
  res.phone.stageTopsWhileScrolling = tops;
  // margin notes stack
  res.phone.margin = await p.evaluate(() => { const m = document.querySelector('.h2x__margin').getBoundingClientRect(); const g = document.querySelector('.h2x__draft').getBoundingClientRect(); return { marginTopBelowDraft: m.top >= g.bottom - 1, marginLeft: Math.round(m.left), marginRight: Math.round(m.right) }; });
  await p.screenshot({ path: OUT + 'phone-fullpage.png', fullPage: true });
  await ctx.close();
}

// ---- 7. fonts self-hosted & Caveat loaded, third-party
{
  const [ctx, p] = await mk();
  const fonts = [];
  p.on('response', (r) => { if (/woff2?$/.test(r.url())) fonts.push(r.url().replace(BASE, '')); });
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  res.fonts = fonts;
  res.caveatLoaded = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.family.includes('Caveat')).map((f) => f.family + ' ' + f.weight + ' ' + f.status); });
  // all pages: no ext requests
  for (const u of ['/', '/case-studies/', '/services/codebase-cleanup/', '/services/codebase-takeover/', '/services/ai-integration/', '/services/upkeep/', '/free-read/', '/privacy/', '/security/', '/terms/', '/legal/', '/writing/']) {
    const r = await p.goto(BASE + u, { waitUntil: 'networkidle' }); (res.pages ??= {})[u] = { status: r.status(), h1: await p.locator('h1').count(), errs: 0 };
  }
  await ctx.close();
}
res.thirdPartyRequests = [...ext];
fs.writeFileSync(new URL('./verify-result.json', import.meta.url), JSON.stringify(res, null, 1));
await b.close();
console.log('done');
