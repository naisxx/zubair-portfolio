// Sitemap for the static build. Routes come from the pages that exist (so /services/ and /about/ appear the moment
// their pages are added), plus every published case study and writing post. Inclusion rules: src/lib/site-index.ts.
import type { APIRoute } from 'astro';
import { siteUrl } from '../settings';
import { getIndexable } from '../lib/site-index';

export const GET: APIRoute = async () => {
  const { paths, cases, posts } = await getIndexable();
  const urls = new Map<string, string | undefined>();
  for (const p of paths) urls.set(p, undefined);
  for (const c of cases) urls.set(`/case-studies/${c.data.slug}/`, c.data.published_date.toISOString().slice(0, 10));
  for (const w of posts) urls.set(`/writing/${w.data.slug}/`, w.data.published_date.toISOString().slice(0, 10));
  const body = [...urls].sort(([a], [b]) => a.localeCompare(b))
    .map(([p, d]) => `  <url><loc>${siteUrl}${p}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
