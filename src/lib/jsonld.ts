// JSON-LD builders (schema.org) for the SEO plan, section 5. Pages pass nodes through BaseLayout's `schema` prop;
// the layout adds the shared Person node (Zubair Noor) to every page. All URLs derive from siteUrl in settings.ts.
import { siteUrl, studio, ext, offers, type OfferSlug } from '../settings';

type Node = Record<string, unknown>;
export const abs = (path: string) => new URL(path, siteUrl + '/').href;
export const ids = { person: abs('/#zubair'), site: abs('/#website') };

const knowsAbout = ['legacy software', 'codebase cleanup', 'software project takeover', 'AI agents', 'Model Context Protocol'];
// sameAs only lists real profile URLs. Until they exist, settings.ext holds '#'.
const sameAs = () => [ext.linkedin, ext.github, ext.clutch, ext.devto].filter((u) => /^https?:\/\//.test(u));

/** The four built services, by @id. Each Service node lives on its own /services/<slug>/ page, so the ids resolve across the site. */
const offerCatalog = (): Node => ({
  '@type': 'OfferCatalog', name: 'Services',
  itemListElement: (Object.keys(offers) as OfferSlug[]).filter((k) => offers[k].built).map((k) => ({ '@id': abs(`/services/${k}/`) + '#service' })),
});

/** The one Person node. BaseLayout adds it to every page, so every `{ '@id': ids.person }` reference resolves. */
export function person(): Node {
  const s = sameAs();
  return {
    '@type': 'Person', '@id': ids.person, name: 'Zubair Noor', jobTitle: 'Senior software architect', url: abs('/'),
    description: 'Senior software architect who takes over legacy and AI-built codebases and makes them clean, agent-ready, or correctly valued.',
    homeLocation: { '@type': 'Place', name: 'Karachi, Pakistan' }, knowsAbout, hasOfferCatalog: offerCatalog(), ...(s.length ? { sameAs: s } : {}),
  };
}

export function website(): Node {
  return { '@type': 'WebSite', '@id': ids.site, url: abs('/'), name: studio.name, publisher: { '@id': ids.person }, inLanguage: 'en' };
}

/** items: [label, path]. Home is added first. Mirrors the ~/a/b crumbs. */
export function breadcrumbs(items: [string, string][]): Node {
  const all: [string, string][] = [['Home', '/'], ...items];
  return { '@type': 'BreadcrumbList', itemListElement: all.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) };
}

/** Markup must match the visible FAQ text. */
export function faqPage(items: { q: string; a: string }[]): Node {
  return { '@type': 'FAQPage', mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
}

type Money = { min: number; max?: number; per?: 'MON' };
export function service(o: { name: string; type: string; path: string; description: string; price?: Money; modified?: string }): Node {
  const p = o.price;
  const spec = !p ? undefined : p.per
    ? { '@type': 'UnitPriceSpecification', priceCurrency: 'EUR', price: p.min, ...(p.max != null ? { minPrice: p.min, maxPrice: p.max } : {}), unitCode: p.per, valueAddedTaxIncluded: false }
    : { '@type': 'PriceSpecification', priceCurrency: 'EUR', minPrice: p.min, ...(p.max != null ? { maxPrice: p.max } : {}), valueAddedTaxIncluded: false };
  return {
    '@type': 'Service', '@id': abs(o.path) + '#service', name: o.name, serviceType: o.type, description: o.description, url: abs(o.path),
    provider: { '@id': ids.person }, ...(o.modified ? { dateModified: o.modified } : {}), areaServed: { '@type': 'Place', name: 'Europe, Australia and worldwide' },
    ...(spec ? { offers: { '@type': 'Offer', url: abs(o.path), priceCurrency: 'EUR', priceSpecification: spec } } : {}),
  };
}

export function article(o: { headline: string; description: string; path: string; published: Date; modified?: Date; aboutPath?: string; aboutName?: string; image?: string }): Node {
  return {
    '@type': 'Article', headline: o.headline, description: o.description, url: abs(o.path), mainEntityOfPage: abs(o.path),
    datePublished: o.published.toISOString(), dateModified: (o.modified && o.modified > o.published ? o.modified : o.published).toISOString(), // never earlier than datePublished
    author: { '@id': ids.person }, publisher: { '@id': ids.person }, ...(o.aboutPath ? { about: { '@type': 'Service', '@id': abs(o.aboutPath) + '#service', ...(o.aboutName ? { name: o.aboutName } : {}), url: abs(o.aboutPath) } } : {}),
    ...(o.image ? { image: o.image } : {}),
  };
}

/** One <script type="application/ld+json"> body. `<` is escaped so page text can never close the tag. */
export const graph = (nodes: Node[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
