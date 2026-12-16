// fix 4: docstack stamp at 390 and footer band stamps on a service page
import { chromium } from 'playwright';
const b = await chromium.launch();
const dir = 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots4/';
for (const w of [360, 390, 1440]) for (const theme of ['light', 'dark']) {
  const p = await (await b.newContext({ viewport: { width: w, height: 844 } })).newPage();
  await p.addInitScript((t) => localStorage.setItem('inherit-theme', t), theme);
  await p.goto('http://localhost:4518/free-read/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  await p.screenshot({ path: dir + `free-top-${theme}-${w}.png` });
  const r = await p.evaluate(() => { const e = document.querySelector('.docstack .in-stamp'); const q = e.getBoundingClientRect(); const ds = document.querySelector('.docstack').getBoundingClientRect(); return [q.left, q.right, ds.left, ds.right, innerWidth]; });
  console.log(w, theme, 'docstack stamp l/r, docstack l/r, vw', JSON.stringify(r));
  await p.goto('http://localhost:4518/services/codebase-cleanup/', { waitUntil: 'networkidle' });
  const st = await p.$$('.in-band__stamps .in-stamp');
  console.log('footer stamps', st.length);
  if (st.length) {
    await (await p.$('.in-band__stamps')).scrollIntoViewIfNeeded();
    await p.waitForTimeout(800);
    await (await p.$('.in-band')).screenshot({ path: dir + `footer-band-${theme}-${w}.png` });
    console.log(JSON.stringify(await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth, [...document.querySelectorAll('.in-band__stamps .in-stamp')].map((e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return [Math.round(Math.atan2(m.b, m.a) * 1800 / Math.PI) / 10, getComputedStyle(e).color, getComputedStyle(e).backgroundColor]; })])));
  }
  await p.close();
}
await b.close();
