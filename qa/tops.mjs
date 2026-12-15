import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1440,height:900}});
await p.goto('http://localhost:4321/',{waitUntil:'networkidle'});
console.log(await p.evaluate(()=>[...document.querySelectorAll('section.sec, .foot')].map(e=>e.id+':'+Math.round(e.getBoundingClientRect().top+scrollY))));
await b.close();
