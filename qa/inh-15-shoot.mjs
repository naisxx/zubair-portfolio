// INH-15: About/founder section at 375/768/1280, light and dark.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:4321';
const out = new URL('./inh-15/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
const css='[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}';
for (const theme of ['light','dark']) for (const w of [375,768,1280]) {
  const c = await b.newContext({ viewport:{width:w,height:900}, colorScheme:theme });
  const pg = await c.newPage();
  await pg.addInitScript(t=>{try{localStorage.setItem('theme',t)}catch(e){}},theme);
  await pg.goto(base+'/',{waitUntil:'networkidle'}); await pg.addStyleTag({content:css});
  await pg.locator('#founder').scrollIntoViewIfNeeded(); await pg.waitForTimeout(400);
  const ov = await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  console.log(theme,w,'overflow-x:',ov, await pg.evaluate(()=>document.documentElement.dataset.theme));
  await pg.locator('section#about').screenshot({path:`${out}about-${w}-${theme}.png`});
  await c.close();
}
await b.close();
