// robots.txt built with the canonical base from settings, so the Sitemap line is always absolute and correct.
// Decision (Zubair): allow every AI crawler, training ones included. To opt out of training, set `training` to 'Disallow'
// below (one place). The search and user-triggered crawlers stay allowed.
import type { APIRoute } from 'astro';
import { siteUrl } from '../settings';

const training: 'Allow' | 'Disallow' = 'Allow'; // GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended
const trainingBots = ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended', 'Applebot-Extended'];
const searchBots = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User', 'Bingbot'];

const group = (bots: string[], rule: string) => bots.map((b) => `User-agent: ${b}\n${rule}: /\n`).join('\n');

export const GET: APIRoute = () => new Response(
  `User-agent: *\nAllow: /\n\n# AI search and user-triggered crawlers: allowed.\n${group(searchBots, 'Allow')}\n# AI training crawlers: ${training === 'Allow' ? 'allowed' : 'blocked'}. Switch them all in one place (the \`training\` constant in src/pages/robots.txt.ts).\n${group(trainingBots, training)}\nSitemap: ${siteUrl}/sitemap.xml\n`,
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
