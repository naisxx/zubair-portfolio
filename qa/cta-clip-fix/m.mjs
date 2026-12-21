import { chromium } from 'playwright';
const b=await chromium.launch();
for(const w of [1440,390]){const p=await (await b.newContext({viewport:{width:w,height:800}})).newPage();
await p.goto('http://localhost:4391/free-read/',{waitUntil:'networkidle'});
console.log(w,await p.evaluate(()=>[...document.querySelectorAll('.in-btn')].slice(0,4).map(b=>{const a=b.querySelector('.in-btn__arrow').getBoundingClientRect();const r=b.getBoundingClientRect();return `${b.className.slice(0,30)} ${r.width.toFixed(1)}x${r.height.toFixed(1)} disc ${a.width}x${a.height}`}).join(' | ')));}
await b.close();
