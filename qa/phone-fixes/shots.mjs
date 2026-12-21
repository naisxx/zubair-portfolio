import { chromium } from 'playwright';
const b=await chromium.launch();
const items=[
 ['d1d2-band','/about/','.in-band'],['d1d2-takeaway','/case-studies/legal-software-handover/','.takeaway'],
 ['d3-price','/services/codebase-takeover/','.price--stack'],
 ['d4d5-code','/','.in-code'],['d6-doc','/free-read/','.docstack']];
for(const port of [4393,4391]) for(const theme of ['light','dark']) for(const w of [320,360,390]){
 const c=await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce'});const p=await c.newPage();
 for(const [n,u,s] of items){
  await p.goto(`http://localhost:${port}${u}`,{waitUntil:'networkidle'});
  await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
  await p.addStyleTag({content:'[data-reveal]{opacity:1!important;transform:none!important}'});await p.waitForTimeout(250);
  const el=p.locator(s).first();await el.scrollIntoViewIfNeeded();
  const bb=await el.boundingBox();
  await p.screenshot({path:`qa/phone-fixes/${port===4393?'before':'after'}-${n}-${w}-${theme}.png`,fullPage:true,clip:{x:0,y:Math.max(0,bb.y+await p.evaluate(()=>scrollY)-10),width:w,height:Math.min(bb.height+30,1400)}});
 }
 await c.close();}
await b.close();
