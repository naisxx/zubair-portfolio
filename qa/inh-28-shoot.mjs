import { chromium } from 'playwright';
const base = 'http://127.0.0.1:4329';
const b = await chromium.launch();
const css='[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}';
for (const w of [1440,390]) {
  const c = await b.newContext({ viewport:{width:w,height:900} });
  const pg = await c.newPage();
  await pg.goto(base+'/about/',{waitUntil:'networkidle'}); await pg.addStyleTag({content:css});
  await pg.locator('.founder__facts').first().screenshot({path:`qa/inh-28/about-facts-${w}.png`});
  await pg.locator('footer').first().screenshot({path:`qa/inh-28/footer-${w}.png`});
  await pg.goto(base+'/free-read/',{waitUntil:'networkidle'}); await pg.addStyleTag({content:css});
  const sel = pg.locator('select[name=country]');
  await sel.scrollIntoViewIfNeeded();
  console.log(w, await sel.locator('option').allTextContents());
  await pg.screenshot({path:`qa/inh-28/free-read-${w}.png`});
  await c.close();
}
await b.close();
