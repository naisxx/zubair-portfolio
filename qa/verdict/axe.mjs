import { chromium } from 'playwright';import fs from 'fs';
const axe=fs.readFileSync('C:/Users/onais/AppData/Local/Temp/claude/s/541919405982/scratchpad/lh/node_modules/axe-core/axe.min.js','utf8');
const B='http://127.0.0.1:4500';
const br=await chromium.launch();
for(const cs of ['light','dark'])for(const vw of [1440,390])for(const p of ['/','/services/codebase-cleanup/','/case-studies/leisure-booking/','/free-read/','/free-read/thanks/']){
 const c=await br.newContext({viewport:{width:vw,height:900},colorScheme:cs});const pg=await c.newPage();
 await pg.goto(B+p,{waitUntil:'networkidle'});
 const h=await pg.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<h;y+=500){await pg.evaluate(y=>scrollTo(0,y),y);await pg.waitForTimeout(80);}
 await pg.evaluate(()=>scrollTo(0,0));await pg.waitForTimeout(900);
 await pg.addScriptTag({content:axe});
 const r=await pg.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}));
 console.log(cs,vw,p,'violations',r.violations.length,r.violations.map(v=>v.id+':'+v.nodes.length+':'+v.nodes[0].target).join(' | '));
 await c.close();
}
await br.close();
