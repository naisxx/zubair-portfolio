import { chromium } from 'playwright';
const pages={'ai':'/case-studies/ai-agents-data-software/','legal':'/case-studies/legal-software-handover/','attractions':'/case-studies/attractions-venue-takeover/','leisure':'/case-studies/leisure-membership-modernisation/','public':'/case-studies/public-sector-erp-longevity/','about':'/about/','home':'/','cleanup':'/services/codebase-cleanup/','takeover':'/services/codebase-takeover/'};
const b=await chromium.launch();
for(const w of [360,1440]){const p=await (await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce'})).newPage();
for(const [n,u] of Object.entries(pages)){await p.goto('http://localhost:4391'+u,{waitUntil:'networkidle'});
await p.addStyleTag({content:'[data-reveal]{opacity:1!important;transform:none!important}'});await p.waitForTimeout(300);
const o=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
console.log(n,w,'overflow',o);
await p.screenshot({path:`qa/answers-applied/${n}-${w}.png`,fullPage:true});}}
await b.close();
