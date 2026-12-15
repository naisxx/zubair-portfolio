import { chromium } from 'playwright';
const B='http://127.0.0.1:4400';
const R=(n,ok,d='')=>console.log((ok?'PASS':'FAIL'),n,d);
const br=await chromium.launch();
// 5 no-JS
{
 const c=await br.newContext({javaScriptEnabled:false,viewport:{width:1440,height:900}});const pg=await c.newPage();
 for(const p of ['/','/services/codebase-cleanup/','/case-studies/leisure-booking/','/free-read/']){
  await pg.goto(B+p);
  const r=await pg.evaluate(()=>{const bad=[];document.querySelectorAll('[data-reveal],[data-reveal] *').forEach(e=>{const s=getComputedStyle(e);if(s.visibility==='hidden'||(+s.opacity===0&&e.textContent.trim()))bad.push(e.className+':'+s.opacity)});
   const words=[...document.querySelectorAll('[data-reveal="word"] *')].filter(e=>{const b=e.getBoundingClientRect();return b.height===0&&e.textContent.trim()}).length;return {bad:bad.slice(0,5),n:bad.length,words}});
  R('noJS reveals '+p,r.n===0&&r.words===0,JSON.stringify(r));
  if(p==='/')await pg.screenshot({path:'qa/verdict/nojs-home.png',fullPage:true});
 }
 await pg.goto(B+'/services/codebase-cleanup/');
 const d=pg.locator('details').nth(1);await d.locator('summary').click();
 R('noJS FAQ toggles exclusive',await d.evaluate(e=>e.open)&&!(await pg.locator('details').nth(0).evaluate(e=>e.open)));
 await pg.goto(B+'/free-read/');
 await pg.fill('[name=name]','Grace Hopper');await pg.fill('[name=email]','grace@acme.io');await pg.fill('[name=company]','Acme');await pg.fill('[name=website]','acme.io');
 await pg.selectOption('[name=role]',{index:1});await pg.selectOption('[name=country]',{index:1});
 await pg.locator('[name=need]').first().check({force:true});
 await pg.fill('[name=what]','A booking system.');await pg.locator('[name=consent]').check({force:true});
 await Promise.all([pg.waitForNavigation(),pg.click('button[type=submit]')]);
 R('noJS valid POST -> thanks',pg.url().endsWith('/free-read/thanks/'),pg.url()+' '+(await pg.locator('h1').first().innerText()));
 await pg.goto(B+'/free-read/');
 await pg.fill('[name=name]','X');await pg.fill('[name=email]','x@gmail.com');
 await Promise.all([pg.waitForNavigation(),pg.click('button[type=submit]')]);
 const t=await pg.content();R('noJS invalid -> form with msgs',pg.url().includes('/free-read/')&&t.includes('work email'),pg.url());
 R('noJS values kept',await pg.inputValue('[name=name]')==='X');
 await c.close();
}
// 6 reduced motion
{
 const c=await br.newContext({reducedMotion:'reduce',viewport:{width:1440,height:900}});const pg=await c.newPage();
 await pg.goto(B+'/',{waitUntil:'networkidle'});
 const r=await pg.evaluate(()=>({cls:document.documentElement.className,infinite:document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations===Infinity).length}));
 R('reduced-motion honoured',/motion-off/.test(r.cls),JSON.stringify(r));
 await c.close();
 const c2=await br.newContext({viewport:{width:1440,height:900}});const p2=await c2.newPage();
 await p2.goto(B+'/',{waitUntil:'networkidle'});
 await p2.click('.in-header [data-motion-toggle]');
 console.log('LS',JSON.stringify(await p2.evaluate(()=>Object.entries(localStorage))));
 await p2.goto(B+'/free-read/',{waitUntil:'networkidle'});
 R('motion switch remembered',await p2.evaluate(()=>/motion-off/.test(document.documentElement.className)));
 await p2.evaluate(()=>{localStorage.clear()});
 await p2.goto(B+'/services/codebase-cleanup/',{waitUntil:'networkidle'});
 const bad=[];const order=[];
 for(let i=0;i<80;i++){await p2.keyboard.press('Tab');
  const r=await p2.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const s=getComputedStyle(e);const b=e.getBoundingClientRect();return {t:e.tagName+'.'+String(e.className).slice(0,30)+' '+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,20),y:Math.round(b.top+scrollY),ol:s.outlineStyle+' '+s.outlineWidth,bs:s.boxShadow!=='none',fv:e.matches(':focus-visible')}});
  if(!r)continue;order.push(r.t+'@'+r.y);if(!r.fv||(r.ol.startsWith('none')&&!r.bs))bad.push(r.t+' '+r.ol);}
 R('focus visible all (offer, 80 tabs)',bad.length===0,JSON.stringify(bad.slice(0,6)));
 console.log('order sample',order.slice(0,14).join(' | '));
 let back=0,prev=-1;for(const o of order){const y=+o.split('@')[1];if(y<prev-50)back++;prev=y}console.log('tab order backwards jumps',back,'of',order.length);
 await c2.close();
}
// 7 features
{
 const c=await br.newContext({viewport:{width:1440,height:900},colorScheme:'dark'});const pg=await c.newPage();
 await pg.goto(B+'/',{waitUntil:'networkidle'});
 console.log('system dark ->',await pg.evaluate(()=>document.documentElement.getAttribute('data-theme')+' '+getComputedStyle(document.body).backgroundColor));
 await pg.click('.in-header [data-theme-toggle]');await pg.waitForTimeout(900);
 console.log('after toggle LS',await pg.evaluate(()=>localStorage.getItem('inherit-theme')));
 await pg.reload({waitUntil:'networkidle'});console.log('persist',await pg.evaluate(()=>document.documentElement.getAttribute('data-theme')));
 await c.close();
 const c2=await br.newContext({viewport:{width:1440,height:900}});const p=await c2.newPage();
 await p.goto(B+'/services/codebase-cleanup/',{waitUntil:'networkidle'});
 const txt=async()=>p.locator('main').innerText();
 let t=await txt();R('EUR default',t.includes('€3,500'));
 await p.click('.in-header [data-cur="AUD"]');await p.waitForTimeout(800);
 t=await txt();R('AUD 3500->5800',t.includes('A$5,800')&&!t.includes('€3,500'),(t.match(/A\$[\d,]+/g)||[]).join(' '));
 R('LS currency AUD',await p.evaluate(()=>localStorage.getItem('inherit-currency'))==='AUD');
 await p.goto(B+'/',{waitUntil:'networkidle'});t=await p.locator('main').innerText();
 R('home 8000->A$13,200',t.includes('A$13,200'),(t.match(/A\$[\d,]+/g)||[]).join(' '));
 await p.goto(B+'/case-studies/leisure-booking/',{waitUntil:'networkidle'});t=await p.locator('main').innerText();R('case price AUD',/A\$[\d,]+/.test(t),(t.match(/A\$[\d,]+/g)||[]).join(' '));
 await c2.close();
 const c3=await br.newContext({timezoneId:'Australia/Sydney',viewport:{width:1440,height:900}});const q=await c3.newPage();
 await q.goto(B+'/services/codebase-cleanup/',{waitUntil:'networkidle'});t=await q.locator('main').innerText();
 R('Sydney tz default AUD',t.includes('A$5,800'));
 const c4=await br.newContext({timezoneId:'Europe/Berlin'});const q4=await c4.newPage();await q4.goto(B+'/services/codebase-cleanup/',{waitUntil:'networkidle'});R('Berlin EUR',(await q4.locator('main').innerText()).includes('€3,500'));
 await c3.close();await c4.close();
}
await br.close();
