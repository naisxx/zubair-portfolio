import { chromium } from 'playwright';
const pages={'public-sector':'/case-studies/public-sector-erp-longevity/','legal':'/case-studies/legal-software-handover/','index':'/case-studies/','upkeep':'/services/upkeep/','about':'/about/'};
const b=await chromium.launch();
for(const w of [360,1440]){const c=await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce'});const p=await c.newPage();
for(const [n,u] of Object.entries(pages)){await p.goto('http://localhost:4391'+u,{waitUntil:'networkidle'});
await p.addStyleTag({content:'[data-reveal]{opacity:1!important;transform:none!important}'});await p.waitForTimeout(400);
const o=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
console.log(n,w,'overflow',o);
await p.screenshot({path:`qa/class-a-corrections/${n}-${w}.png`,fullPage:true});}}
await b.close();
