import { chromium } from 'playwright';
const b=await chromium.launch();
for(const port of [4393,4391]){const p=await (await b.newContext({viewport:{width:360,height:800}})).newPage();
await p.goto(`http://localhost:${port}/about/`,{waitUntil:'networkidle'});
console.log(port,await p.evaluate(()=>[...document.querySelectorAll('.in-btn')].map(e=>{const r=e.getBoundingClientRect();return `${e.closest('section,header,footer')?.className} ${r.width.toFixed(0)}x${r.height.toFixed(1)}`}).join(' | ')));}
await b.close();
