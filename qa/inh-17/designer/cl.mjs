import { chromium } from 'playwright';
const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1440,height:900}});
const p=await c.newPage();
await p.goto('http://localhost:4401/',{waitUntil:'networkidle'});
const info=await p.evaluate(()=>{const s=document.querySelector('.cl');const r=s.getBoundingClientRect();return [r.top+scrollY,r.height,getComputedStyle(document.querySelector('.cl__stage')).position]});
console.log(info);
for(const pr of [0,0.5,1]){
  const y=info[0]-64+pr*(info[1]-780);
  await p.evaluate(v=>scrollTo(0,v),y); await p.waitForTimeout(1500);
  await p.screenshot({path:`raw/cl-${pr*100}.png`});
}
await b.close();
