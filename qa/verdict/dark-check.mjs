import { chromium } from 'playwright';
const br=await chromium.launch();const c=await br.newContext({colorScheme:'dark'});const p=await c.newPage();
await p.goto('http://127.0.0.1:4500/free-read/');console.log('theme',await p.evaluate(()=>document.documentElement.getAttribute('data-theme')));await br.close();
