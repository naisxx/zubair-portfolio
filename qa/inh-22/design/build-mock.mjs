// Generates mock.html from the same data shape the spec defines (see spec.md). Run: node build-mock.mjs
import { readFileSync, writeFileSync } from 'node:fs';
let css = readFileSync('services.css', 'utf8')
  .replace("@supports not (grid-template-rows: subgrid) { .svc { grid-template-rows: none; grid-row: auto; align-content: start; } .svc__prices { align-self: end; } }", "@supports not (grid-template-rows: subgrid) { .svc { display: flex; flex-direction: column; grid-row: auto; } .svc__prices { margin-top: auto; } }")
  .replace("/* No subgrid: rows still align at the bottom because .svc__prices is align-self:end inside a stretched card. */", "/* No subgrid: flex column, price block pinned to the bottom of the stretched card. */");
writeFileSync('services.css', css);
const offers = [
 ['01','ai-integration','AI integration for legacy software','Let AI agents use your product without rewriting it.','For CTOs and CEOs of software vendors with a product that is ten years old or more.','We add an agent layer beside the code you already trust, with permissions and an audit log, starting with an assessment of what is worth exposing.',[['assessment','€2,500–4,000',''],['agent build','€8,000–20,000','']],'Build is paid when acceptance tests pass.',false],
 ['02','codebase-cleanup','Codebase cleanup sprint','Make your AI-built codebase smaller and readable again, in one week.','For CTOs of startups with paying users and an AI-built codebase.',"We pin what it does, cut what it doesn't need, and you pay in proportion to the reduction we deliver.",[['per week','€3,500–8,000','']],'Price by size band. Paid in proportion to the reduction.',true],
 ['03','codebase-takeover','Codebase takeover','Take over a codebase before you buy it, inherit it, or lose its team.','For acquirers and for companies whose vendor or lead developer is leaving.','First a plan: the risks, the key-person gaps and the first 90 days. Then, if you want it, we run the codebase for you.',[['plan','€3,000–6,000',''],['takeover','€4,000–8,000','/month']],'Plan is a fixed fee. Takeover is monthly, end it with notice.',false],
 ['04','upkeep','Upkeep plan','Keep the codebase clean as AI keeps writing code.','For teams we have already worked with, after a cleanup, a takeover or an integration.','We keep the guardrails current and run the regression checks, so the gains from the project do not wear off.',[['monthly plan','€500–1,500','/month']],'Paid monthly. Stop with the notice written in the plan.',false],
];
const circle = (a) => `<span class="mark">${a}<svg class="pen-svg pen-svg--circle" aria-hidden="true" focusable="false" viewBox="0 0 100 100" preserveAspectRatio="none" style="left:-10px;top:-9px;width:calc(100% + 20px);height:calc(100% + 18px);filter:url(#rough)"><path class="w1 vis" d="M18 8 C55 -4 97 2 99 42 C101 80 70 99 40 96 C10 93 -2 72 2 46 C5 18 30 2 64 6 C74 7 82 10 88 16"></path><path class="w2 vis" d="M58 3 C88 6 101 28 98 54"></path></svg></span>`;
const cards = offers.map(([n,slug,name,out,who,body,pr,terms,circ]) => `
      <article class="svc">
        <p class="svc__n">${n}</p>
        <h3 class="svc__name"><a class="svc__link" href="/services/${slug}/">${name}</a></h3>
        <p class="svc__out">${out}</p>
        <p class="svc__who">${who}</p>
        <p class="svc__body">${body}</p>
        <div><dl class="svc__prices">${pr.map(([l,a,u]) => `<div class="svc__price"><dt>${l}</dt><dd>${circ ? circle(a) : a}${u}</dd></div>`).join('')}</dl><p class="svc__terms">${terms}</p><span class="svc__more" aria-hidden="true">How it works</span></div>
      </article>`).join('');
const L = (p) => `<link rel="stylesheet" href="../../../src/styles/${p}.css">`;
writeFileSync('mock.html', `<!DOCTYPE html>
<html lang="en" class="js in-motion-off" data-theme="light">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>INH-22 Services section mock (static, final state)</title>
${['tokens','bundle','site','fixes','pen'].map(L).join('')}<link rel="stylesheet" href="services.css">
<script>var t=new URLSearchParams(location.search).get('theme');if(t)document.documentElement.setAttribute('data-theme',t);</script>
</head>
<body><div class="site">
<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="rough" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4"></feTurbulence><feDisplacementMap in="SourceGraphic" scale="2.2"></feDisplacementMap></filter></svg>
<section class="sec" id="services">
  <div class="wrap">
    <div class="sechead-row">
      <div class="in-sechead"><div class="in-sechead__gutter" aria-hidden="true">01<br>02<br>03<br>04<br>05<br>06</div><p class="in-sechead__path">~/<b>services</b> · 4 services, 1 free read</p><h2 class="in-sechead__word">Services</h2></div>
      <div class="sechead-aside">
        <p class="muted" style="font-size:18px;margin:0">Fixed scope, fixed price, and payment tied to the result we commit to.</p>
        <span class="pen-wrap"><span class="pen pen-note pen-note--block" style="font-size:28px;transform:rotate(-1.5deg)">Not sure? Most teams start with the cleanup<svg class="pen-svg pen-svg--inline" aria-hidden="true" focusable="false" viewBox="0 0 60 100" style="width:34px;height:58px;vertical-align:top;margin-left:4px;filter:url(#rough)"><path class="w1" d="M10 4 C40 20 46 52 30 94"></path><path class="w1" d="M30 94 L14 76 M30 94 L44 74"></path></svg></span></span>
      </div>
    </div>
    <div class="svc-entry">
      <p class="svc-entry__n">00</p>
      <div><span class="svc-entry__tag">start here · free</span><h3 class="svc-entry__name">Free codebase read</h3></div>
      <p class="svc-entry__out">A 2-page written read of your codebase: what it does well, the three biggest risks and what a fix would cost. Read-only access, under NDA.</p>
      <a class="in-btn in-btn--primary in-btn--sm svc-entry__cta" href="/free-read/"><span class="in-btn__label">Request the free read</span><span class="in-btn__arrow" aria-hidden="true">→</span></a>
    </div>
    <div class="svc-grid">${cards}
    </div>
  </div>
</section>
</div></body></html>`);
