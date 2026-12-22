// Single settings file: site name, prices, links. Change a price here and every page updates.
export const studio = {
  name: 'Zubair Noor',
  email: 'hello@[domain]',
  legalEntity: '[Legal entity name]',
  year: 2027,
};

// Canonical base for every absolute URL (canonical, og:url, sitemap, JSON-LD). Comes from `site` in astro.config.mjs
// (SITE_URL env). PLACEHOLDER domain until launch: see PLACEHOLDERS.md.
export const siteUrl: string = String(import.meta.env.SITE || 'https://example.com').replace(/\/$/, '');

export type Price = { eur: number; per?: string };
const cleanupEur = { s: 3500, m: 6000, l: 8000 }; // one source for the bare and the per-week cleanup prices
export const prices = {
  ai: { eur: 8000 },
  cleanup: { eur: cleanupEur.s },
  cleanupM: { eur: cleanupEur.m },
  cleanupL: { eur: cleanupEur.l },
  // Same prices with the unit, for the Services hub and JSON-LD (Home keeps the bare `cleanup`).
  cleanupWk: { eur: cleanupEur.s, per: '/week' },
  cleanupMWk: { eur: cleanupEur.m, per: '/week' },
  cleanupLWk: { eur: cleanupEur.l, per: '/week' },
  aiMax: { eur: 20000 },
  takeover: { eur: 3000 },
  takeoverMax: { eur: 6000 },
  takeoverMonth: { eur: 4000, per: '/month' },
  takeoverMonthMax: { eur: 8000, per: '/month' },
  ready: { eur: 2500 },
  readyMax: { eur: 4000 },
  upkeep: { eur: 500, per: '/mo' },
  upkeepMax: { eur: 1500, per: '/mo' },
  upkeepLong: { eur: 500, per: ' a month' },
} satisfies Record<string, Price>;

// Range shown as one amount (e.g. €3,000–6,000). The unit shows once, after the top end.
export const range = {
  eur: (lo: Price, hi: Price) => '€' + lo.eur.toLocaleString('en-GB') + '–' + hi.eur.toLocaleString('en-GB') + (hi.per ?? ''),
};

export const fmt = {
  eur: (p: Price) => '€' + p.eur.toLocaleString('en-GB') + (p.per ?? ''),
};

export const nav = [
  { label: 'Services', href: '/services/' },
  { label: 'Case studies', href: '/case-studies/' },
  { label: 'Writing', href: '/writing/' },
  { label: 'About', href: '/about/' },
];
export const freeReadHref = '/free-read/';

export const caseHref = '/case-studies/'; // index of all published case studies

// Offers a case study can point to (`related_offer` in its front matter).
// `built` = a page exists at /services/<slug>/. Others fall back to the Services section on Home until their page is built.
export const offers = {
  'ai-integration': { name: 'AI integration for legacy software', short: 'AI integration', out: 'Let AI agents use your product without rewriting it.', price: 'ai', built: true },
  'codebase-cleanup': { name: 'Codebase cleanup', short: 'codebase cleanup', out: 'Make your AI-built codebase smaller and readable again, in one week.', price: 'cleanup', built: true },
  'codebase-takeover': { name: 'Codebase takeover', short: 'codebase takeover', out: 'Take over a codebase before you buy it, inherit it, or lose its team.', price: 'takeover', built: true },
  'upkeep': { name: 'Upkeep plan', short: 'upkeep plan', out: 'Keep the codebase clean as AI keeps writing code.', price: 'upkeep', built: true },
} as const satisfies Record<string, { name: string; short: string; out: string; price: keyof typeof prices; built: boolean }>;
export type OfferSlug = keyof typeof offers;
export const offerHref = (slug: string) => (slug in offers && offers[slug as OfferSlug].built ? `/services/${slug}/` : '/#services');
export const servicesHref = '/services/';
// "Last updated" date per service page (one source of truth, shown on the page and sent as dateModified in JSON-LD).
// Set it to the date of the last real content change to that page.
export const servicesUpdated: Record<OfferSlug, string> = {
  'ai-integration': '2026-12-22',
  'codebase-cleanup': '2026-12-22',
  'codebase-takeover': '2026-12-22',
  'upkeep': '2026-12-22',
};
// Price ranges per service, as [low, high] keys of `prices`. Used by llms.txt so prices are never typed twice.
export const servicePriceRanges: Record<OfferSlug, { label: string; lo: keyof typeof prices; hi: keyof typeof prices }[]> = {
  'ai-integration': [{ label: 'agent-readiness assessment (1 to 2 weeks)', lo: 'ready', hi: 'readyMax' }, { label: 'agent integration build (usually 4 to 8 weeks, by scope)', lo: 'ai', hi: 'aiMax' }],
  'codebase-cleanup': [{ label: 'one-week cleanup, by codebase size', lo: 'cleanupWk', hi: 'cleanupLWk' }],
  'codebase-takeover': [{ label: 'takeover plan (2 weeks)', lo: 'takeover', hi: 'takeoverMax' }, { label: 'hands-on takeover', lo: 'takeoverMonth', hi: 'takeoverMonthMax' }],
  'upkeep': [{ label: 'monthly plan', lo: 'upkeep', hi: 'upkeepMax' }],
};
export const aboutHref = '/about/';
export const readinessHref = '/services/ai-integration/#agent-readiness';
export const writingHref = '/writing/';
// Pages that exist for the legal/trust links.
export const legal = { privacy: '/privacy/', terms: '/terms/', notice: '/legal/', security: '/security/', nda: '/security/#nda' };
// External profiles that do not exist yet. Each renders href="#" plus data-placeholder="<key>"; listed in PLACEHOLDERS.md and
// the only bare "#" links qa/links.mjs accepts.
export const ext = { github: '#', clutch: '#', devto: '#', linkedin: '#', voiceCall: '#', email: '#' };
export const voiceCallHref = ext.voiceCall; // TODO: scheduler URL (voice only, 30 minutes)
