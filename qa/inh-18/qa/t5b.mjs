import { chromium } from 'playwright';
const b = await chromium.launch();
const dir = 'C:/inherit-hq/projects/website/qa/inh-18/qa/shots5/';
for (const theme of ['light', 'dark']) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 })).newPage();
  await p.addInitScript((t) => localStorage.setItem('inherit-theme', t), theme);
  await p.goto('http://localhost:4518/', { waitUntil: 'networkidle' });
  for (const [name, sel] of [['hero', '.h2x .pen-svg--circle'], ['price', '.in-offer__price .pen-svg--circle'], ['process', '.step--key .pen-svg--circle']]) {
    const e = await p.$(sel); await e.evaluate((x) => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(6000);
    const bx = await e.boundingBox();
    await p.screenshot({ path: dir + `zoom-${name}-${theme}.png`, clip: { x: bx.x - 6, y: bx.y - 6, width: bx.width + 12, height: bx.height + 12 } });
  }
  await p.close();
}
await b.close();
