const B='http://127.0.0.1:4500';
const ok={name:'Ada Lovelace',email:'ada@acme.io',company:'Acme',website:'acme.io',role:'CTO',country:'Germany',need:'Cleanup',what:'w',consent:'yes'};
const post=(body,h={},raw)=>fetch(B+'/api/free-read',{method:'POST',headers:{'content-type':'application/json',...h},body:raw??JSON.stringify(body),redirect:'manual'});
const show=async(n,r)=>{const t=await r.text();console.log(n.padEnd(28),r.status,'cc='+r.headers.get('cache-control'),t.slice(0,110))};
const wait=()=>new Promise(s=>setTimeout(s,61000));
// limit is 6/min: batch 1
await show('oversize body',await post(null,{},JSON.stringify({...ok,what:'x'.repeat(200000)})));
await show('newline in name',await post({...ok,name:'A\r\nBcc: x@y.z'}));
await show('same-origin JSON',await post(ok,{origin:B}));
await show('object values',await post({...ok,name:{a:1}}));
const f=await fetch(B+'/api/free-read',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',origin:B},body:'name=x',redirect:'manual'});
console.log('form invalid',f.status,f.headers.get('location'),'cc='+f.headers.get('cache-control'),'cookie='+(f.headers.get('set-cookie')||'').slice(0,160));
const f2=await fetch(B+'/api/free-read',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',origin:B},body:new URLSearchParams({...ok,name:'50%x Lee',nda:'yes'}),redirect:'manual'});
const ck=f2.headers.get('set-cookie');console.log('form valid',f2.status,f2.headers.get('location'),'cc='+f2.headers.get('cache-control'),'cookie='+ck);
const t=await fetch(B+'/free-read/thanks/',{headers:{cookie:ck.split(';')[0]}});console.log('thanks % name',t.status,'cc='+t.headers.get('cache-control'),(await t.text()).match(/Got it, [^<]*/)?.[0]);
const fr=await fetch(B+'/free-read/');console.log('free-read cc',fr.headers.get('cache-control'));
const t2=await fetch(B+'/free-read/thanks/',{headers:{cookie:'fr_name=%E0%A4%A'}});console.log('thanks bad pct',t2.status);
