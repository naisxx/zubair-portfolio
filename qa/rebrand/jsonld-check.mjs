import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const walk=d=>readdirSync(d).flatMap(n=>{const p=join(d,n);return statSync(p).isDirectory()?walk(p):p.endsWith('.html')?[p]:[]});
const dec=s=>s.replace(/&quot;/g,'"').replace(/&#39;|&#x27;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ');
const strip=h=>dec(h.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,'')).replace(/\s+/g,' ');
let fail=0; const out=[];
const bad=(f,m)=>{fail++;out.push(`FAIL ${f}: ${m}`)};
for(const f of walk('dist')){
  const raw=readFileSync(f,'utf8'); const blocks=[...raw.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const page=f.replace(/\\/g,'/');
  if(!blocks.length){out.push(`NOTE ${page}: no JSON-LD`);continue}
  let nodes=[];
  for(const b of blocks){try{const j=JSON.parse(b);nodes.push(...(j['@graph']||[j]))}catch(e){bad(page,'parse '+e.message)}}
  const all=[]; const walkN=(o,top)=>{if(Array.isArray(o))return o.forEach(x=>walkN(x,top));if(o&&typeof o==='object'){all.push(o);Object.values(o).forEach(v=>walkN(v,false))}};
  walkN(nodes,true);
  const types=n=>[].concat(n['@type']||[]);
  const defined=new Set(all.filter(n=>n['@id']&&Object.keys(n).length>1).map(n=>n['@id']));
  const refs=all.filter(n=>n['@id']&&Object.keys(n).length===1).map(n=>n['@id']);
  for(const r of refs) if(!defined.has(r)) bad(page,'dangling ref '+r);
  const persons=all.filter(n=>types(n).includes('Person'));
  const top=persons.filter(n=>n.name==='Zubair Noor');
  const full=persons.filter(n=>n['@id']&&Object.keys(n).length>1);
  if(full.length!==1) bad(page,`full Person nodes=${full.length}`); else if(full[0].name!=='Zubair Noor'||full[0].jobTitle!=='Senior software architect') bad(page,'person name/title '+full[0].name+'/'+full[0].jobTitle);
  if(persons.some(p=>p.name&&p.name!=='Zubair Noor')) bad(page,'other person '+persons.map(p=>p.name));
  const pid=full[0]?.['@id'];
  for(const n of all){ for(const k of ['worksFor','founder','founders']) if(k in n) bad(page,k+' present');
    if(types(n).some(t=>/Organization|LocalBusiness|ProfessionalService/.test(t))) bad(page,'org-ish type '+types(n));}
  const isP=v=>v&&(v['@id']===pid||(v['@type']==='Person'&&v.name==='Zubair Noor'));
  for(const n of all){const t=types(n);
    if(t.includes('Service')&&n.provider===undefined&&!n.serviceType){out.push(`stub ${page}: Service stub (about/ItemList reference) ${n.name||n['@id']}`)} else if(t.includes('Service')&&!isP(n.provider)) bad(page,'Service provider not Person: '+n.name);
    if(t.includes('WebSite')&&!isP(n.publisher)) bad(page,'WebSite publisher');
    if(t.some(x=>/Article/.test(x))){ if(!isP(n.author)) bad(page,'Article author'); if(!isP(n.publisher)) bad(page,'Article publisher');}
    if(t.includes('FAQPage')){
      const vis=strip(raw); for(const q of n.mainEntity){const a=q.acceptedAnswer.text.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
        if(!vis.includes(q.name.replace(/\s+/g,' '))) bad(page,'FAQ q not visible: '+q.name);
        if(!vis.includes(a)) bad(page,'FAQ a not visible: '+q.name+' => '+a.slice(0,80));}
      out.push(`ok  ${page}: FAQ ${n.mainEntity.length} Q&A match visible`)}
  }
  const og=(raw.match(/property="og:site_name" content="([^"]*)"/)||[])[1]; const title=(raw.match(/<title>([^<]*)/)||[])[1];
  out.push(`info ${page}: types=${[...new Set(all.flatMap(types))].join(',')} og:site_name=${og} title=${dec(title||'')}`);
}
console.log(out.join('\n')); console.log(fail?`FAILURES: ${fail}`:'ALL JSON-LD CHECKS PASS');
