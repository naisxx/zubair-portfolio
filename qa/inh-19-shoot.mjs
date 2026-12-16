// INH-19: for each pen section, (1) park the trigger element at 80% of the viewport height (below the new 65% trigger line) and
// screenshot it, (2) scroll it to 40% and screenshot frames at 0.3 / 1 / 2 / 4 s. Usage: node qa/inh-19-shoot.mjs <old|new>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const phase = process.argv[2] || 'new';
const base = process.env.BASE || 'http://localhost:4321';
const sections = { symptoms: '.cols3 [data-reveal="pen"]', services: '.sechead-aside [data-reveal="pen"]', 'services-price': '.in-offer__price .mark', process: '.step--key .mark', cases: '#cases .mark', founder: '.founder__sign', band: '.loud' };
const only = process.env.ONLY;
const b = await chromium.launch();
for (const theme of ['light', 'dark']) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme }); const p = await c.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(6500); // hero sequence finished, no scrolling yet
  for (const [name, sel] of Object.entries(sections)) {
    if (only && name !== only) continue;
    const dir = new URL(`./inh-19/${name}/`, import.meta.url); mkdirSync(dir, { recursive: true });
    const f = (n) => new URL(`${phase}-${w}-${theme}-${n}.png`, dir).pathname.replace(/^\/([A-Za-z]:)/, '$1');
    const place = (frac) => p.evaluate(([s, fr]) => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * fr, behavior: 'instant' }); }, [sel, frac]);
    await place(0.8); await p.waitForTimeout(2600);
    const st = await p.evaluate((s) => { const e = document.querySelector(s); return { in: e.hasAttribute('data-in'), running: e.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length }; }, sel);
    console.log(phase, name, w, theme, 'at 80%: data-in', st.in, 'running anims', st.running);
    await p.screenshot({ path: f('0-parked') });
    await place(0.4);
    for (const [t, label] of [[300, '1-0.3s'], [700, '2-1s'], [1000, '3-2s'], [2000, '4-4s']]) { await p.waitForTimeout(t); await p.screenshot({ path: f(label) }); }
  }
  await c.close();
}
await b.close();
