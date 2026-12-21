import { chromium } from 'playwright';
const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:360,height:900},reducedMotion:'reduce'})).newPage();
await p.goto('http://localhost:4391/',{waitUntil:'networkidle'});
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,25))}});await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{const o=[];document.querySelectorAll('.cl__t').forEach(e=>{const l=e.closest('.cl__ln').getBoundingClientRect();const r=e.getBoundingClientRect();if(r.right>l.right+0.5)o.push([e.textContent,r.right-l.right,e.closest('.cl').hasAttribute('data-final'),getComputedStyle(e.closest('.cl__ln')).whiteSpace])});return JSON.stringify(o)}));
await b.close();
