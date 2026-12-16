// INH-7 QA: takeover deliverables section at 1440/1100/1024/390 light+dark, geometry check, no-JS, and other-pages diff vs inh-6.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:4321';
const out = new URL('./inh-7/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
for (const w of [1440,1100,1024,390]) for (const t of ['light','dark']) {
  const c = await b.newContext({ viewport:{width:w,height:900}, colorScheme:t });
  const pg = await c.newPage();
  await pg.goto(base+'/services/codebase-takeover/',{waitUntil:'networkidle'});
  await pg.addStyleTag({content:'[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}'});
  const ul = pg.locator('ul.deliv--3'); await ul.scrollIntoViewIfNeeded(); await pg.waitForTimeout(500);
  const r = await ul.locator('li').evaluateAll(l=>l.map(e=>{const x=e.getBoundingClientRect();return [Math.round(x.left),Math.round(x.top),Math.round(x.width)]}));
  console.log(w,t,JSON.stringify(r), 'overflow', await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  const sec = pg.locator('section.sec').filter({has:ul}).first();
  await sec.screenshot({path:`${out}takeover-deliverables-${w}-${t}.png`});
  await c.close();
}
// no-JS
const c = await b.newContext({ javaScriptEnabled:false, viewport:{width:1440,height:900} });
const pg = await c.newPage(); await pg.goto(base+'/services/codebase-takeover/');
console.log('noJS text', await pg.locator('ul.deliv--3').innerText().then(s=>s.replace(/\s+/g,' ').slice(0,80)), 'visible', await pg.locator('ul.deliv--3 li').first().isVisible());
await pg.screenshot({path:out+'takeover-nojs-1440.png',fullPage:true});
await b.close();
