import { chromium } from 'playwright';
const b=await chromium.launch(); const out=[];
for(const w of [600,640,700,768,800,860,900,960,1000,1024,1100,1180,1280,1366]){
  const p=await (await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce'})).newPage();
  await p.goto('http://127.0.0.1:4321/',{waitUntil:'networkidle'});
  const r=await p.evaluate(()=>{const wm=document.querySelector('.in-header .in-wordmark').getBoundingClientRect();const h=document.querySelector('.in-header');
    const kids=[...h.querySelectorAll('a,button')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());const maxR=Math.max(...kids.map(k=>k.right));
    return {wmH:wm.height,wmW:Math.round(wm.width),maxRight:Math.round(maxR),cw:document.documentElement.clientWidth,sw:document.documentElement.scrollWidth}});
  out.push(`${w}: wordmark ${r.wmW}x${r.wmH} ${r.wmH>40?'WRAPPED':'ok'}; header rightmost ${r.maxRight}/${r.cw}${r.maxRight>r.cw?' CLIPPED':''}; scrollW ${r.sw}`);
}
console.log(out.join('\n')); await b.close();
