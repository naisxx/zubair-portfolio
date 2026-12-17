// robots.txt built with the canonical base from settings, so the Sitemap line is always absolute and correct.
import type { APIRoute } from 'astro';
import { siteUrl } from '../settings';
export const GET: APIRoute = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
