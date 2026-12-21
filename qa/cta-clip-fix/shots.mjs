import { chromium } from 'playwright';
const b=await chromium.launch();
const out=[];
for(const theme of ['light','dark']) for(const w of [320,360,390,414]){
 const c=await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce'});const p=await c.newPage();
 await p.addInitScript(t=>{try{localStorage.setItem('theme',t)}catch{}},theme);
 for(const [n,u] of [['legal','/case-studies/legal-software-handover/'],['index','/case-studies/'],['thanks','/free-read/thanks/']]){
  await p.goto('http://localhost:4391'+u,{waitUntil:'networkidle'});
  await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
  await p.addStyleTag({content:'[data-reveal]{opacity:1!important;transform:none!important}'});await p.waitForTimeout(200);
  const sels=[['band','.in-band'],['takeaway','.takeaway'],['formcard','.formcard']];
  for(const [sn,s] of sels){const el=p.locator(s).first();if(!await el.count())continue;
   const btn=el.locator('.in-btn').first();
   if(await btn.count()){const bb=await btn.boundingBox();out.push(`${theme} ${w} ${n}/${sn} btn ${Math.round(bb.width)}x${Math.round(bb.height)}`);
    await btn.scrollIntoViewIfNeeded();await btn.hover();await p.waitForTimeout(350);
    await el.screenshot({path:`qa/cta-clip-fix/after-${n}-${sn}-${w}-${theme}-hover.png`});
    await btn.focus();await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');await p.mouse.move(0,0);await p.waitForTimeout(300);
    await el.screenshot({path:`qa/cta-clip-fix/after-${n}-${sn}-${w}-${theme}-focus.png`});}
  }
 }
 await c.close();}
console.log(out.join('\n'));await b.close();
