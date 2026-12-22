// One list of what is public and indexable, shared by sitemap.xml and llms.txt so they never disagree.
// Left out on purpose: noindex pages (/writing/ while empty), draft studies and posts, and the legal and security pages
// (noindex until lawyer review / placeholders resolved).
import { getCollection } from 'astro:content';

const skip = new Set(['/legal/', '/privacy/', '/terms/', '/security/']); // all noindex until resolved (see LegalPage)
const pages = Object.keys(import.meta.glob('../pages/**/*.astro'))
  .filter((f) => !f.includes('['))
  .map((f) => f.replace(/^\.\.\/pages/, '').replace(/\.astro$/, '').replace(/\/index$/, '') + '/')
  .map((p) => (p === '//' ? '/' : p));

export async function getIndexable() {
  const cases = await getCollection('case-studies', ({ data }) => !data.draft);
  const posts = await getCollection('writing', ({ data }) => !data.draft);
  const paths = pages.filter((p) => !skip.has(p) && !(p === '/writing/' && posts.length === 0));
  return { paths, cases, posts };
}
