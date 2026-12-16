// INH-6 QA: full-page shots (1440/390, light/dark) of price/removed-control pages + open phone menu + free-read AU check.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:4321';
const pages = { home:'/', cleanup:'/services/codebase-cleanup/', takeover:'/services/codebase-takeover/', upkeep:'/services/upkeep/', ai:'/services/ai-integration/', 'free-read':'/free-read/', 'case-index':'/case-studies/', case:'/case-studies/attractions-venue-takeover/', privacy:'/privacy/', terms:'/terms/' };
const out = new URL('./inh-6/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const b = await chromium.launch();
for (const [n, p] of Object.entries(pages)) for (const w of [1440, 390]) for (const t of ['light','dark']) {
  const c = await b.newContext({ viewport:{width:w,height:w===1440?900:844}, colorScheme:t });
  const pg = await c.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await pg.goto(base+p,{waitUntil:'networkidle'}); await pg.evaluate(()=>document.fonts.ready);
  const h = await pg.evaluate(()=>document.documentElement.scrollHeight);
  for (let y=0;y<h;y+=300){await pg.evaluate(v=>scrollTo(0,v),y);await pg.waitForTimeout(100);} await pg.waitForTimeout(1500); await pg.evaluate(()=>scrollTo(0,0)); await pg.waitForTimeout(400);
  const sw = await pg.evaluate(()=>document.documentElement.scrollWidth);
  console.log(n,w,t,'h',h,sw>w?'OVERFLOW '+sw:'', errs.length?'ERR '+errs:'');
  await pg.screenshot({path:`${out}${n}-${w}-${t}.png`,fullPage:true});
  if (w===390 && n==='home') { // open menu
    const btn = pg.locator('button[aria-expanded]').first(); await btn.click(); await pg.waitForTimeout(600);
    await pg.screenshot({path:`${out}menu-open-390-${t}.png`});
  }
  await c.close();
}
// free-read Australia
const c = await b.newContext({viewport:{width:1440,height:900}}); const pg = await c.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await pg.goto(base+'/free-read/',{waitUntil:'networkidle'});
const sel = pg.locator('select').filter({has:pg.locator('option',{hasText:'Australia'})}).first();
console.log('AU select count', await sel.count());
await sel.selectOption({label:'Australia'});
await pg.waitForTimeout(500);
console.log('body has AUD/currency note:', await pg.evaluate(()=>/\bAUD\b|A\$|currency/i.test(document.body.innerText)));
await pg.screenshot({path:out+'free-read-australia-1440.png',fullPage:true});
console.log('page errors:', errs);
await b.close();
