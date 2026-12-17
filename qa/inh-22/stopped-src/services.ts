// Content for the Home Services section (INH-22). A content writer edits copy HERE only.
// Prices are never typed as numbers: lo / hi are keys into `prices` in src/settings.ts. `slug` and the lo/hi keys are not copy.
import { prices, range } from '../settings';

export const services = {
  path: 'services', meta: '4 services, 1 free read', word: 'Services',
  dek: 'Fixed scope, fixed price, and payment tied to the result we commit to.',
  pen: 'Not sure? Most teams start with the cleanup',
  entry: {
    n: '00', tag: 'start here · free', name: 'Free codebase read',
    out: 'A 2-page written read of your codebase: what it does well, the three biggest risks and what a fix would cost. Read-only access, under NDA.',
    cta: 'Request the free read', href: '/free-read/',
  },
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

type PriceKey = keyof typeof prices;
export const priceText = (lo: string, hi: string) => range.eur(prices[lo as PriceKey], prices[hi as PriceKey]);
