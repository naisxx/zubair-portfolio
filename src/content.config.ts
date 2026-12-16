import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const step = z.object({ when: z.string(), title: z.string(), text: z.string() });
const decision = z.object({ type: z.enum(['kept', 'added', 'deferred']), title: z.string(), text: z.string() });
const metric = z.object({ value: z.string(), label: z.string(), note: z.string() });

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/case-studies' }),
  schema: z.object({
    slug: z.string(),
    // Drafts are never built, listed, linked or counted (see src/lib/case-studies.ts).
    draft: z.boolean().default(false),
    // Field paths holding invented values to confirm (also listed in PLACEHOLDERS.md).
    placeholders: z.array(z.string()).default([]),
    title: z.string(),
    offer_tag: z.enum(['Takeover', 'Cleanup', 'AI integration', 'Modernisation']),
    related_offer: z.string(),
    industry: z.string(),
    region: z.string(),
    loc: z.string(),
    age_years: z.string(),
    stack: z.array(z.string()),
    team_size: z.string(),
    duration: z.string(),
    card_metric: z.object({ value: z.string(), label: z.string() }),
    steps: z.array(step),
    decisions: z.array(decision),
    metrics: z.array(metric),
    takeaway: z.string(),
    published_date: z.coerce.date(),
  }),
});

export const collections = { 'case-studies': caseStudies };
