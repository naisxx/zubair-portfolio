import { chromium } from 'playwright';
const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844}});
const p=await c.newPage();
await p.addInitScript(()=>localStorage.setItem('inherit-motion','off'));
await p.goto('http://localhost:4401/',{waitUntil:'networkidle'});
console.log(JSON.stringify(await p.evaluate(()=>{const W=innerWidth;const o=[];document.querySelectorAll('main *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1)&&!e.closest('.in-marquee')&&!e.closest('svg'))o.push([e.outerHTML.slice(0,160),Math.round(r.left),Math.round(r.right),Math.round(r.top+scrollY),[...e.getClientRects()].length])});return o})));
await p.screenshot({path:'raw/phone-hero.png',clip:{x:0,y:0,width:390,height:700}});
await b.close();
