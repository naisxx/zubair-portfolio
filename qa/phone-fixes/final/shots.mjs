import { chromium } from 'playwright';
const b=await chromium.launch();
for(const theme of ['light','dark']){
 for(const w of [320,344,360,390]){const p=await (await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce'})).newPage();
  await p.goto('http://localhost:4391/',{waitUntil:'networkidle'});await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
  const el=p.locator('.in-code').first();await el.scrollIntoViewIfNeeded();await p.waitForTimeout(300);
  console.log('bar',theme,w,await p.evaluate(()=>{const s=document.querySelector('.in-code__bar span');const r=document.createRange();r.selectNodeContents(s);return [...r.getClientRects()].length+' lines'}));
  await el.screenshot({path:`qa/phone-fixes/final/code-${w}-${theme}.png`});}
 for(const w of [360,600,601,768,1024,1440]){const p=await (await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce'})).newPage();
  await p.goto('http://localhost:4391/free-read/',{waitUntil:'networkidle'});await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
  await p.addStyleTag({content:'[data-reveal]{opacity:1!important;transform:none!important}.in-stamp{opacity:1!important;animation:none!important}'});await p.waitForTimeout(300);
  const el=p.locator('.docstack');await el.scrollIntoViewIfNeeded();const bb=await el.boundingBox();
  await p.screenshot({path:`qa/phone-fixes/final/doc-${w}-${theme}.png`,fullPage:true,clip:{x:Math.max(0,bb.x-50),y:bb.y+await p.evaluate(()=>scrollY)-40,width:Math.min(w-Math.max(0,bb.x-50),bb.width+100),height:bb.height+80}});}
}
await b.close();
