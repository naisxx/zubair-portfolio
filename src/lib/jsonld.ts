// JSON-LD builders (schema.org) for the SEO plan, section 5. Pages pass nodes through BaseLayout's `schema` prop;
// the layout adds the shared Organization node to every page. All URLs derive from siteUrl in settings.ts.
import { siteUrl, studio, ext } from '../settings';

type Node = Record<string, unknown>;
export const abs = (path: string) => new URL(path, siteUrl + '/').href;
export const ids = { org: abs('/#organization'), person: abs('/#zubair'), site: abs('/#website') };

const knowsAbout = ['legacy software', 'codebase cleanup', 'software project takeover', 'AI agents', 'Model Context Protocol'];
// sameAs only lists real profile URLs. Until they exist, settings.ext holds '#'.
const sameAs = () => [ext.linkedin, ext.github, ext.clutch].filter((u) => /^https?:\/\//.test(u));

export function organization(): Node {
  const s = sameAs();
  return {
    '@type': ['Organization', 'ProfessionalService'], '@id': ids.org, name: studio.name, url: abs('/'),
    logo: abs('/favicon.svg'), description: 'Founder-led studio that takes over legacy and AI-built codebases and makes them clean, agent-ready, or correctly valued.',
    founder: { '@id': ids.person }, areaServed: { '@type': 'Place', name: 'Europe, Australia and worldwide' }, knowsAbout, ...(s.length ? { sameAs: s } : {}),
  };
}

export function person(): Node {
  const s = sameAs();
  return {
    '@type': 'Person', '@id': ids.person, name: 'Zubair Noor', jobTitle: 'Founder', worksFor: { '@id': ids.org }, url: abs('/about/'),
    homeLocation: { '@type': 'Place', name: 'Karachi, Pakistan' }, knowsAbout, ...(s.length ? { sameAs: s } : {}),
  };
}

export function website(): Node {
  return { '@type': 'WebSite', '@id': ids.site, url: abs('/'), name: studio.name, publisher: { '@id': ids.org }, inLanguage: 'en' };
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
export function service(o: { name: string; type: string; path: string; description: string; price?: Money }): Node {
  const p = o.price;
  const spec = !p ? undefined : p.per
    ? { '@type': 'UnitPriceSpecification', priceCurrency: 'EUR', price: p.min, ...(p.max != null ? { minPrice: p.min, maxPrice: p.max } : {}), unitCode: p.per, valueAddedTaxIncluded: false }
    : { '@type': 'PriceSpecification', priceCurrency: 'EUR', minPrice: p.min, ...(p.max != null ? { maxPrice: p.max } : {}), valueAddedTaxIncluded: false };
  return {
    '@type': 'Service', '@id': abs(o.path) + '#service', name: o.name, serviceType: o.type, description: o.description, url: abs(o.path),
    provider: { '@id': ids.org }, areaServed: { '@type': 'Place', name: 'Europe, Australia and worldwide' },
    ...(spec ? { offers: { '@type': 'Offer', url: abs(o.path), priceCurrency: 'EUR', priceSpecification: spec } } : {}),
  };
}

export function article(o: { headline: string; description: string; path: string; published: Date; modified?: Date; aboutPath?: string; image?: string }): Node {
  return {
    '@type': 'Article', headline: o.headline, description: o.description, url: abs(o.path), mainEntityOfPage: abs(o.path),
    datePublished: o.published.toISOString(), dateModified: (o.modified ?? o.published).toISOString(),
    author: { '@id': ids.person }, publisher: { '@id': ids.org }, ...(o.aboutPath ? { about: { '@id': abs(o.aboutPath) + '#service' } } : {}),
    ...(o.image ? { image: o.image } : {}),
  };
}

/** One <script type="application/ld+json"> body. `<` is escaped so page text can never close the tag. */
export const graph = (nodes: Node[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
