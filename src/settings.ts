// Single settings file: studio name, prices, links. Change a price here and every page updates.
export const studio = {
  name: 'Inherit', // working name
  email: 'hello@[domain]',
  legalEntity: '[Legal entity name]',
  year: 2027,
};

// AUD price list is derived from the EUR list: AUD = EUR x 1.65, rounded
// (to the nearest 50 below 1,000, nearest 100 above). EUR 3,500 -> A$5,800; EUR 8,000 -> A$13,200.
export const audRate = 1.65;

export function toAud(eur: number): number {
  const raw = eur * audRate;
  const step = raw >= 1000 ? 100 : 50;
  return Math.round(raw / step) * step;
}

export type Price = { eur: number; per?: string };
export const prices = {
  ai: { eur: 8000 },
  cleanup: { eur: 3500 },
  cleanupM: { eur: 6000 },
  cleanupL: { eur: 8000 },
  takeover: { eur: 3000 },
  takeoverMonth: { eur: 4000, per: '/month' },
  ready: { eur: 2500 },
  upkeep: { eur: 500, per: '/mo' },
  upkeepLong: { eur: 500, per: ' a month' },
} satisfies Record<string, Price>;

export const fmt = {
  eur: (p: Price) => '€' + p.eur.toLocaleString('en-GB') + (p.per ?? ''),
  aud: (p: Price) => 'A$' + toAud(p.eur).toLocaleString('en-AU') + (p.per ?? ''),
};

export const nav = [
  { label: 'Services', href: '/services/codebase-cleanup/' },
  { label: 'Case studies', href: '/case-studies/' },
  { label: 'Open source', href: '/#open-source' },
  { label: 'Writing', href: '#' },
  { label: 'About', href: '/#about' },
];
export const freeReadHref = '/free-read/';

export const caseHref = '/case-studies/'; // index of all published case studies

// Offers a case study can point to (`related_offer` in its front matter).
// `built` = a page exists at /services/<slug>/. Others fall back to the Services section on Home until their page is built.
export const offers = {
  'ai-integration': { name: 'AI integration for legacy software', short: 'AI integration', out: 'Let AI agents use your product without rewriting it.', price: 'ai', built: false },
  'codebase-cleanup': { name: 'Codebase cleanup', short: 'codebase cleanup', out: 'Make your AI-built codebase smaller and readable again, in one week.', price: 'cleanup', built: true },
  'codebase-takeover': { name: 'Codebase takeover', short: 'codebase takeover', out: 'Take over a codebase before you buy it, inherit it, or lose its team.', price: 'takeover', built: false },
  'upkeep': { name: 'Upkeep plan', short: 'upkeep plan', out: 'Keep the codebase clean as AI keeps writing code.', price: 'upkeep', built: false },
} as const satisfies Record<string, { name: string; short: string; out: string; price: keyof typeof prices; built: boolean }>;
export type OfferSlug = keyof typeof offers;
export const offerHref = (slug: string) => (slug in offers && offers[slug as OfferSlug].built ? `/services/${slug}/` : '/#services');
export const voiceCallHref = '#'; // TODO: scheduler URL (voice only, 30 minutes)
