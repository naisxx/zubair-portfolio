// INH-19 A: pen marks / notes / band wait until ~65% of the viewport, play once, no replay
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const base = process.env.BASE || 'http://localhost:4519';
const out = 'C:/inherit-hq/projects/website/qa/inh-19/qa/shotsA/';
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const log = [];
const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
let bad = 0;
for (const theme of ['light', 'dark']) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h } });
  const p = await c.newPage();
  await p.addInitScript((t) => { localStorage.setItem('inherit-theme', t); window.__starts = []; document.addEventListener('animationstart', (e) => window.__starts.push([e.animationName, e.target.className && e.target.className.baseVal !== undefined ? e.target.tagName : (e.target.className || e.target.tagName)].join(':')), true); }, theme);
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(300);
  const info = await p.evaluate(() => {
    const hero = document.querySelector('.h2x');
    const triggers = [...document.querySelectorAll('[data-reveal="pen"], [data-reveal="band"]')].map((e, i) => ({ i, kind: e.dataset.reveal, inHero: !!(hero && hero.contains(e)), cls: e.className.toString().slice(0, 30) || e.tagName, y: e.getBoundingClientRect().top + scrollY, h: e.offsetHeight, text: e.textContent.trim().slice(0, 25) }));
    return { triggers };
  });
  const T = info.triggers.filter((t) => !t.inHero);
  L(`[${theme} ${w}] non-hero triggers: ${T.length} (hero: ${info.triggers.length - T.length})`);
  // initial: unplayed
  const init = await p.evaluate(() => {
    const hero = document.querySelector('.h2x');
    const els = [...document.querySelectorAll('[data-reveal="pen"], [data-reveal="band"]')].filter((e) => !(hero && hero.contains(e)));
    const early = els.filter((e) => e.hasAttribute('data-in')).map((e) => e.textContent.trim().slice(0, 20));
    const running = document.getAnimations().filter((a) => els.some((e) => e.contains(a.effect && a.effect.target) ) && a.playState === 'running').length;
    return { early, running, heroIn: [...document.querySelectorAll('.h2x [data-reveal="pen"]')].map((e) => e.hasAttribute('data-in')) };
  });
  const ok0 = init.early.length === 0 || init.early.every(() => false);
  L(`  at load (scrollY 0, vh ${h}): non-hero already data-in: ${JSON.stringify(init.early)} running anims in them: ${init.running}; hero data-in: ${init.heroIn}`);
  // Are any non-hero triggers already inside the first 65% at load? those legitimately play. report
  const firstScreenAllowed = T.filter((t) => t.y < h * 0.65).map((t) => t.text);
  const early = init.early.filter((x) => !firstScreenAllowed.includes(x));
  if (early.length || (init.running && !firstScreenAllowed.length)) { bad++; L('  FAIL unplayed-at-load'); }
  // real scroll in steps; record the viewport ratio when each trigger gets data-in
  const seen = new Map();
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  let frames = 0;
  for (let y = 0; y <= total - h + 40; y += 120) {
    await p.evaluate((v) => scrollTo(0, v), y);
    await p.waitForTimeout(110);
    const st = await p.evaluate(() => {
      const hero = document.querySelector('.h2x');
      return [...document.querySelectorAll('[data-reveal="pen"], [data-reveal="band"]')].map((e, i) => ({ i, inHero: !!(hero && hero.contains(e)), din: e.hasAttribute('data-in'), top: e.getBoundingClientRect().top, bottom: e.getBoundingClientRect().bottom, sent: e.querySelector('[data-sentinel]') ? e.querySelector('[data-sentinel]').getBoundingClientRect().top : null, text: e.textContent.trim().slice(0, 25) }));
    });
    for (const s of st) if (!s.inHero && s.din && !seen.has(s.i)) {
      seen.set(s.i, { ratioTop: +(s.top / h).toFixed(2), ratioSent: s.sent === null ? null : +(s.sent / h).toFixed(2), text: s.text, y });
      if (frames < 8 && (theme === 'light')) { frames++; await p.screenshot({ path: out + `${w}-trigger-${s.i}.png` }); }
    }
    // before the trigger fires, nothing may be in data-in whose top is below 65% + one step (120px)
    for (const s of st) if (!s.inHero && s.din && (s.sent ?? s.top) > h * 0.65 + 130) { bad++; L(`  FAIL ${s.text} data-in while at ${(s.top / h).toFixed(2)} vh`); }
  }
  for (const [i, v] of seen) L(`  trigger#${i} "${v.text}" went data-in when top at ${v.ratioTop} of viewport${v.ratioSent !== null ? ' (sentinel at ' + v.ratioSent + ')' : ''}  [scrollY ${v.y}]`);
  const never = T.filter((t) => !seen.has(t.i) && !t.inHero);
  if (never.length) { bad++; L('  FAIL never played: ' + never.map((t) => t.text).join(' | ')); }
  // replay check: scroll back up and down, animationstart events must not increase
  const n0 = await p.evaluate(() => window.__starts.length);
  for (let y = total; y >= 0; y -= 300) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(40); }
  for (let y = 0; y <= total; y += 300) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(40); }
  await p.waitForTimeout(500);
  const n1 = await p.evaluate(() => window.__starts.length);
  L(`  animationstart events: before replay-scroll ${n0}, after ${n1} ${n1 === n0 ? 'ok' : 'FAIL replay'}`);
  if (n1 !== n0) bad++;
  await c.close();
}
writeFileSync(out + 'log.txt', log.join('\n'));
await b.close();
console.log('bad', bad);
