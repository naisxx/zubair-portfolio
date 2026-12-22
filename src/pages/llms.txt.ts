// /llms.txt (llms.txt convention): a plain markdown map of the site for AI answer engines.
// Same inclusion rules as sitemap.xml (src/lib/site-index.ts). Prices come from settings.ts, never typed here.
import type { APIRoute } from 'astro';
import { siteUrl, studio, offers, servicePriceRanges, prices, range, freeReadHref, aboutHref, type OfferSlug } from '../settings';
import { getIndexable } from '../lib/site-index';
import { getLiveCaseStudies } from '../lib/case-studies';

const link = (title: string, path: string, note?: string) => `- [${title}](${siteUrl}${path})${note ? `: ${note}` : ''}`;
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

export const GET: APIRoute = async () => {
  const { paths, posts } = await getIndexable();
  const has = (p: string) => paths.includes(p);

  const services = (Object.keys(offers) as OfferSlug[]).filter((k) => offers[k].built && has(`/services/${k}/`)).map((k) => {
    const price = servicePriceRanges[k].map((r) => `${r.label} ${range.eur(prices[r.lo], prices[r.hi])}`).join('; ');
    return link(offers[k].name, `/services/${k}/`, `${offers[k].out} Price: ${price} (EUR, excluding VAT).`);
  });
  const writing = [...posts].sort((a, b) => b.data.published_date.getTime() - a.data.published_date.getTime())
    .map((w) => link(w.data.title, `/writing/${w.data.slug}/`, oneLine(w.data.description)));

  const cases = await getLiveCaseStudies(); // same published list, in display order
  const section = (heading: string, items: string[]) => (items.length ? [`## ${heading}\n\n${items.join('\n')}`] : []);

  const sections: string[] = [
    `# ${studio.name}`,
    `> Senior software architect who takes over legacy and AI-built codebases and makes them clean, agent-ready, or correctly valued. Independent, based in Karachi (UTC+5), working with clients in Europe, Australia and elsewhere. Prices are in EUR.`,
    ...section('Services', has('/services/') || services.length ? [...(has('/services/') ? [link('All services', '/services/')] : []), ...services] : []),
    ...section('Free codebase read', has(freeReadHref) ? [link('Free codebase read', freeReadHref, 'a free 2-page written read of a codebase: what it does well, the three biggest risks, what a fix would cost in EUR, and an honest yes or no. Delivered within 5 working days of receiving access, at most 4 hours of my time, from read-only access with no production data.')] : []),
    ...section('Case studies', cases.map((c) => link(c.data.title, `/case-studies/${c.data.slug}/`, oneLine(c.data.seo_description ?? `${c.data.industry}, ${c.data.region}.`)))),
    ...section('Writing', writing),
    ...section('About', has(aboutHref) ? [link('About Zubair Noor', aboutHref, 'background, experience and how I work.')] : []),
  ];
  return new Response(sections.join('\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
