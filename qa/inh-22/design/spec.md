# INH-22 Services section: spec for web-dev

Files: `mock.html` (static, final state, real site CSS), `services.css` (drop-in, ready to import as `src/styles/services.css` after `site.css`), `mock-{1440,1024,768,390}-{light,dark}.png`, `build-mock.mjs` (generates the mock from the same data shape), `findings.md`.

## Concept
All four services are equal cards in a 2x2 grid (1 column under 768 px). The free codebase read is a full-width "start here" row above the grid, because it is the entry point to every service. Same language as the site: ink rule on top, hairline rules, mono labels, IBM Plex, no boxes, no gradients, no new colours.
Order and numbers: 00 free read, 01 AI integration, 02 cleanup sprint, 03 takeover, 04 upkeep (agent-readiness lives inside 01 as the "assessment" price row; link the card to `/services/ai-integration/`). The pen note's arrow (right column) lands on card 02, the cleanup, at 1024+.

## Data (ONE file: `src/lib/services.ts`; content writer edits only this)
```ts
import { prices, range } from '../settings';
export const services = {
  path: 'services', meta: '4 services, 1 free read', word: 'Services',          // section head
  dek: 'Fixed scope, fixed price, and payment tied to the result we commit to.',
  pen: 'Not sure? Most teams start with the cleanup',                           // pen note text (arrow added by component)
  entry: { n: '00', tag: 'start here · free', name: 'Free codebase read',
           out: 'A 2-page written read of your codebase: what it does well, the three biggest risks and what a fix would cost. Read-only access, under NDA.',
           cta: 'Request the free read', href: '/free-read/' },
  offers: [
    { n: '01', slug: 'ai-integration', name: 'AI integration for legacy software',
      out: 'Let AI agents use your product without rewriting it.',
      who: 'For CTOs and CEOs of software vendors with a product that is ten years old or more.',
      body: 'We add an agent layer beside the code you already trust, with permissions and an audit log, starting with an assessment of what is worth exposing.',
      prices: [{ label: 'assessment', lo: 'ready', hi: 'readyMax' }, { label: 'agent build', lo: 'ai', hi: 'aiMax' }],
      terms: 'Build is paid when acceptance tests pass.' },
    { n: '02', slug: 'codebase-cleanup', name: 'Codebase cleanup sprint',
      out: 'Make your AI-built codebase smaller and readable again, in one week.',
      who: 'For CTOs of startups with paying users and an AI-built codebase.',
      body: "We pin what it does, cut what it doesn't need, and you pay in proportion to the reduction we deliver.",
      prices: [{ label: 'per week', lo: 'cleanup', hi: 'cleanupL', circle: true }],
      terms: 'Price by size band. Paid in proportion to the reduction.' },
    { n: '03', slug: 'codebase-takeover', name: 'Codebase takeover',
      out: 'Take over a codebase before you buy it, inherit it, or lose its team.',
      who: 'For acquirers and for companies whose vendor or lead developer is leaving.',
      body: 'First a plan: the risks, the key-person gaps and the first 90 days. Then, if you want it, we run the codebase for you.',
      prices: [{ label: 'plan', lo: 'takeover', hi: 'takeoverMax' }, { label: 'takeover', lo: 'takeoverMonth', hi: 'takeoverMonthMax' }],
      terms: 'Plan is a fixed fee. Takeover is monthly, end it with notice.' },
    { n: '04', slug: 'upkeep', name: 'Upkeep plan',
      out: 'Keep the codebase clean as AI keeps writing code.',
      who: 'For teams we have already worked with, after a cleanup, a takeover or an integration.',
      body: 'We keep the guardrails current and run the regression checks, so the gains from the project do not wear off.',
      prices: [{ label: 'monthly plan', lo: 'upkeep', hi: 'upkeepMax' }],
      terms: 'Paid monthly. Stop with the notice written in the plan.' },
  ],
} as const;
```
Prices are keys into `settings.ts` `prices` (never typed as numbers); render with `range.eur(prices[lo], prices[hi])` (the unit prints once after the top end: `/month`; cleanup has none, hence the label "per week"). Writer-editable fields: dek, pen, meta, entry.*, and per offer name, out, who, body, price labels, terms. Not editable without a price decision: `lo/hi` keys, `slug`. EUR only, no Australia. `index.astro` loses its local `offers` array; Footer and PhoneMenu can read `services.offers` too (name + slug) so lists never drift. Note the footer/`settings.offers` still carry "Codebase cleanup" as name; the section card name "Codebase cleanup sprint" is a design choice, writer may revert.

## Markup (component `src/components/ServicesSection.astro`; replaces `<section id="services">` content)
```html
<section class="sec" id="services"><div class="wrap">
  <div class="sechead-row"> <SectionHead .../> <div class="sechead-aside"> <p class="muted" data-reveal>dek</p>
     <span class="pen-wrap" data-reveal="pen"><PenNote size={28} rot={-1.5} at={400} dur={900}>pen<PenArrow dir="down" at={1300}/></PenNote></span></div></div>
  <div class="svc-entry" data-reveal> <p class="svc-entry__n">00</p> <div><span class="svc-entry__tag">..</span><h3 class="svc-entry__name">..</h3></div>
     <p class="svc-entry__out">..</p> <a class="in-btn in-btn--primary in-btn--sm svc-entry__cta" href>..</a> </div>
  <div class="svc-grid">
    <article class="svc" data-reveal style="--d: {i*80}ms">
      <p class="svc__n">01</p>
      <h3 class="svc__name"><a class="svc__link" href="/services/<slug>/">Name</a></h3>   <!-- the only link; ::after stretches it over the card -->
      <p class="svc__out">..</p><p class="svc__who">..</p><p class="svc__body">..</p>
      <div><dl class="svc__prices"><div class="svc__price"><dt>label</dt><dd>€2,500–4,000</dd></div>...</dl>
           <p class="svc__terms">..</p><span class="svc__more" aria-hidden="true">How it works</span></div>
    </article> x4
  </div></div></section>
```
`dl` rows are `div > dt + dd` (valid HTML). CSS: `services.css` as delivered, no edits needed. Each card has exactly 6 children = `grid-row: span 6` with `subgrid`, so name, outcome, who, body and the price block line up across the row even when text length differs.

## Per breakpoint (verified in screenshots, 0 px horizontal overflow at all four, both themes)
- 1440 / 1200 content: 2x2, cell padding 40 px on the inner side, vertical divider rule between columns. Entry row: 4 columns (n, name, text, button). Pen note sits right of the head, arrow over card 02.
- 1024: same 2x2 (cells 480 px). Entry row text wraps to 4 lines max; fine.
- 768: 2x2 with 28 px inner padding, names 26 px, entry row becomes 3 columns (n, name, button) with text under. Pen note drops below the dek (existing `.sechead-row` wrap). Cleanup price circle stays inside the card.
- 390: one column; entry row stacks (32 px n column, text and button at column 2); cards separated by hairlines; button left aligned. Arrow points down at the entry row.
No `subgrid` browsers: `@supports not` fallback makes cards flex columns with the price block pinned to the bottom.

## Pen marks
1. Services pen note + down arrow: unchanged component use, `data-reveal="pen"`, in `.sechead-aside`, starts when it is within the screen (existing INH-19 trigger line). Text keeps the v2 copy.
2. Circle around the cleanup price `€3,500–8,000` only (not the label or the terms line): `<PenCircle at={500} padX={10} padY={9}>` inside `.svc__price dd` for the price with `circle: true`. Scroll-triggered by the same `data-reveal="pen"` observer as every other pen mark; it must NOT use `reveal={false}`. Circle overshoots 10 px sideways and 9 px vertically; the card padding and the 32 px wrap gutter keep it from clipping. Don't put "/month" style units inside it (cleanup has none).
No pen marks elsewhere in the section (keeps the section calm and the cleanup hint meaningful).

## States and motion
- Cards use the stretched link (`.svc__link::after`): hover = paper-raised background and accent name (matches `.in-offer:hover`); focus-visible = 2 px `--focus` outline around the whole card (via `:has`; fallback: link outline suppressed only where `:has` is supported, otherwise add `outline` to `.svc__link:focus-visible`).
- Reveal: card `data-reveal` with stagger `--d` 0/80/160/240 ms (existing system); entry row reveals first. All reveals scroll-triggered, none on page load.
- Motion off, reduced motion, or no JS: `html.in-motion-off`, `prefers-reduced-motion` and `html:not(.js)` already force `[data-reveal]` visible and pen marks drawn; the mock is exactly this final state. Content is plain server-rendered HTML, readable without JS.

## Accessibility
- One `h2` (section word), `h3` per service and for the free read; each service has one link only (name), no duplicate "How it works" link: that span is `aria-hidden` decoration inside the stretched card.
- Prices are real text. Price circle SVGs and arrows `aria-hidden`. The pen note is real text.
- Contrast (tokens, measured): ink #141714 on #F4F2EC about 16:1; muted #575C56 on #F4F2EC about 6.3:1; accent #0B6B59 on #F4F2EC about 6.2:1; dark ink-muted #A2A79F on #0F1311 about 7.9:1; dark accent #5CD6B2 on #0F1311 about 10:1. Pen red #BF3418 on paper about 5.2:1 and #FF8A6B on dark about 8:1 (decorative marks anyway).
- Touch targets: whole card is the target (min 150 px tall); entry button `min-height: 44px`; no tiny standalone links.
- Heading text stays selectable; `price` rows keep `dt/dd` association for screen readers ("assessment, €2,500-4,000").

## Also for web-dev (outside the section)
Header nav `Services` -> `/#services`; set service-page `current` accordingly; Upkeep eyebrow `05` -> `04`; optional `/services/` index rendering the same `ServicesSection` (handoff spec asks for it).
