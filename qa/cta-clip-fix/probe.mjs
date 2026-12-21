import { chromium } from 'playwright';
const [,, url, w]=process.argv;
const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:+w,height:800}})).newPage();
await p.goto('http://localhost:4391'+url,{waitUntil:'networkidle'});
await p.addStyleTag({content:'[data-reveal]{opacity:1!important;transform:none!important}'});
console.log(await p.evaluate(()=>{const o=[];document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+0.5)o.push(e.tagName+'.'+e.className+' '+Math.round(r.right)+' '+e.textContent.trim().slice(0,30))});return o.slice(0,15).join('\n')}));
await b.close();
