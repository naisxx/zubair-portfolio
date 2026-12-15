import { chromium } from 'playwright';
const B='http://127.0.0.1:4500';
const P=['/','/services/codebase-cleanup/','/case-studies/leisure-booking/','/free-read/','/free-read/thanks/'];
const R=(n,ok,d='')=>console.log((ok?'PASS':'FAIL'),n,d);
const br=await chromium.launch();
// 2. overflow 390
for(const cs of ['light','dark'])for(const p of P){
 const c=await br.newContext({viewport:{width:390,height:844},colorScheme:cs});const pg=await c.newPage();
 await pg.goto(B+p,{waitUntil:'networkidle'});
 const o=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth,iw:innerWidth}));
 R(`overflow390 ${cs} ${p}`,o.sw<=o.iw&&o.bw<=o.iw,JSON.stringify(o));
 await pg.screenshot({path:`qa/verdict/m390-${cs}-${p.replace(/\W+/g,'_')}.png`,fullPage:true});
 await c.close();
}
// menu
{
 const c=await br.newContext({viewport:{width:390,height:844}});const pg=await c.newPage();
 await pg.goto(B+'/',{waitUntil:'networkidle'});
 await pg.click('#in-menu-btn');await pg.waitForTimeout(600);
 R('menu open',await pg.evaluate(()=>document.getElementById('in-menu').classList.contains('is-open')&&!document.getElementById('in-menu').inert));
 R('focus in menu',await pg.evaluate(()=>document.getElementById('in-menu').contains(document.activeElement)));
 R('bg inert',await pg.evaluate(()=>[...document.querySelectorAll('.site > :not(#in-menu)')].every(e=>e.inert)));
 // trap
 let ok=true;for(let i=0;i<20;i++){await pg.keyboard.press('Tab');if(!await pg.evaluate(()=>document.getElementById('in-menu').contains(document.activeElement)))ok=false;}
 for(let i=0;i<20;i++){await pg.keyboard.press('Shift+Tab');if(!await pg.evaluate(()=>document.getElementById('in-menu').contains(document.activeElement)))ok=false;}
 R('focus trap tab/shift-tab',ok);
 // prefs
 await pg.click('#in-menu [data-cur="AUD"]');R('menu currency AUD',await pg.evaluate(()=>localStorage.getItem('inherit-currency')==='AUD'));
 await pg.click('#in-menu [data-theme-toggle]');await pg.waitForTimeout(800);R('menu theme',await pg.evaluate(()=>localStorage.getItem('inherit-theme')),await pg.evaluate(()=>document.documentElement.getAttribute('data-theme')));
 await pg.click('#in-menu [data-motion-toggle]');R('menu motion',await pg.evaluate(()=>document.getElementById('in-menu').querySelector('[data-motion-toggle]').getAttribute('aria-checked')==='false'),await pg.evaluate(()=>document.documentElement.className));
 await pg.screenshot({path:'qa/verdict/menu-open.png'});
 await pg.keyboard.press('Escape');await pg.waitForTimeout(500);
 R('esc closes + focus returns',await pg.evaluate(()=>document.getElementById('in-menu').inert&&document.activeElement.id==='in-menu-btn'),await pg.evaluate(()=>document.activeElement.outerHTML.slice(0,80)));
 R('bg not inert after',await pg.evaluate(()=>[...document.querySelectorAll('.site > :not(#in-menu)')].every(e=>!e.inert)));
 // close button
 await pg.click('#in-menu-btn');await pg.click('#in-menu [data-menu-close]');await pg.waitForTimeout(400);
 R('close button returns focus',await pg.evaluate(()=>document.activeElement.id==='in-menu-btn'));
 await c.close();
}
// 4 JS size
{
 const c=await br.newContext();const pg=await c.newPage();let tot=0,raw=0;const files=new Set();
 for(const p of P){
  const rs=[];pg.on('response',async r=>{const u=r.url();if(/\.js(\?|$)/.test(u)||(r.headers()['content-type']||'').includes('javascript')){rs.push(r)}});
  await pg.goto(B+p,{waitUntil:'networkidle'});
  for(const r of rs){if(files.has(r.url()))continue;files.add(r.url());const b=await r.body();raw+=b.length;}
  pg.removeAllListeners('response');
 }
 console.log('JS files',[...files]);
 // inline scripts
 let inl=0;for(const p of P){const h=await (await fetch(B+p)).text();for(const m of h.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g))inl+=m[1].length;}
 console.log('JS external raw bytes (union)',raw,'inline bytes (sum over 5 pages)',inl);
 await c.close();
}
await br.close();
