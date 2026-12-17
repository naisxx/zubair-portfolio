// Sitemap for the static build. Routes come from the pages that exist (so /services/ and /about/ appear the moment
// their pages are added), plus every published case study and writing post. Left out on purpose: noindex pages
// (/free-read/thanks/, /writing/ while empty), draft studies and posts, and the legal and security pages (noindex until lawyer review / placeholders resolved).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { siteUrl } from '../settings';

const skip = new Set(['/free-read/thanks/', '/legal/', '/privacy/', '/terms/', '/security/']); // all noindex until resolved (see LegalPage)
const pages = Object.keys(import.meta.glob('./**/*.astro'))
  .filter((f) => !f.includes('['))
  .map((f) => f.replace(/^\./, '').replace(/\.astro$/, '').replace(/\/index$/, '') + '/')
  .map((p) => (p === '//' ? '/' : p));

export const GET: APIRoute = async () => {
  const cases = await getCollection('case-studies', ({ data }) => !data.draft);
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  const urls = new Map<string, string | undefined>();
  for (const p of pages) if (!skip.has(p) && !(p === '/writing/' && posts.length === 0)) urls.set(p, undefined);
  for (const c of cases) urls.set(`/case-studies/${c.data.slug}/`, c.data.published_date.toISOString().slice(0, 10));
  for (const w of posts) urls.set(`/writing/${w.data.slug}/`, w.data.published_date.toISOString().slice(0, 10));
  const body = [...urls].sort(([a], [b]) => a.localeCompare(b))
    .map(([p, d]) => `  <url><loc>${siteUrl}${p}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
