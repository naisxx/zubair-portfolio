import { getCollection, type CollectionEntry } from 'astro:content';

export type CaseStudy = CollectionEntry<'case-studies'>;

// Display order: the three featured studies first (Home shows these), then the rest.
const order = ['leisure-membership-modernisation', 'attractions-venue-takeover', 'ai-agents-data-software', 'public-sector-erp-longevity', 'legal-software-handover'];
const rank = (s: CaseStudy) => { const i = order.indexOf(s.data.slug); return i < 0 ? order.length : i; };

/** Published studies only. A study with `draft: true` (none right now) never appears in the index, Home, related links or counts. */
export async function getLiveCaseStudies(): Promise<CaseStudy[]> {
  const all = await getCollection('case-studies', ({ data }) => !data.draft);
  return all.sort((a, b) => rank(a) - rank(b));
}

/** Paths to build. Drafts are only previewable in `astro dev`; a production build never emits them. */
export async function getRoutableCaseStudies(): Promise<CaseStudy[]> {
  const all = await getCollection('case-studies', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => rank(a) - rank(b));
}

export const featuredSlugs = order.slice(0, 3);
export const caseHref = (slug: string) => `/case-studies/${slug}/`;
export const offerFilter = (tag: string) => tag.toLowerCase().replace(/\s+/g, '-');
// File-tab label on cards, e.g. "attractions-venue-takeover.md" (the offer prefix no longer fits the longest slugs at 1440)
export const caseTab = (s: CaseStudy) => `${s.data.slug}.md`;
export const metaLine = (s: CaseStudy) => `${s.data.industry.replace(/\s*\(.*\)$/, '')} · ${s.data.loc.replace(/\s*across systems/, '')} · ${s.data.age_years} yrs`;
