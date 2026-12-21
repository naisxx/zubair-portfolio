import { chromium } from 'playwright';
const b=await chromium.launch();
for(const port of [4393,4391]){const p=await (await b.newContext({viewport:{width:390,height:800}})).newPage();
await p.goto(`http://localhost:${port}/about/`,{waitUntil:'networkidle'});
console.log(port,await p.evaluate(()=>{const e=document.querySelector('.in-band .in-btn');const l=e.querySelector('.in-btn__label');const cs=getComputedStyle(e);const r=e.getBoundingClientRect(),lr=l.getBoundingClientRect();return JSON.stringify({w:r.width,h:r.height,lw:lr.width,lh:lr.height,disp:cs.display,ws:getComputedStyle(l).whiteSpace,lhh:getComputedStyle(l).lineHeight,font:cs.fontSize,fix:e.parentElement.className})}));}
await b.close();
