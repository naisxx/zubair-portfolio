# INH-22 findings: "why only the codebase audit in Services?"

## Cause (short)
Not a data bug and not an INH-6 cut. Home already lists five rows (AI integration, cleanup, takeover, agent-readiness, upkeep) from one array in `src/pages/index.astro` (lines 45-51, rendered 139-145). The site *reads* as cleanup-only for four design reasons:

1. **Header "Services" goes straight to cleanup.** `src/settings.ts` `nav[0]` = `{ label: 'Services', href: '/services/codebase-cleanup/' }`. There is no `/services` index page (the handoff spec, `inherit-handoff/spec.md` lines 30-41 and 136, requires one listing the offers as cards). All four service pages also set `current="/services/codebase-cleanup/"`, so Services is highlighted as cleanup everywhere. Every page's breadcrumb "services" link goes to `/#services`.
2. **Home gives cleanup three emphasis devices and the others none.** Pen note + arrow "Not sure? Most teams start with the cleanup" (index.astro line 136), a pen circle on the cleanup price (line 142), and the full-viewport pinned `CleanupScrub` section immediately below. The reference (`reference/screenshots/home-v2-services-cleanup.png`, Home.dc.html lines 101-106) has the same note and circle, but it also showed five equal rows with no pinned section pushing the rest away, so it read balanced. v2 added the pinned cleanup demo directly under the list.
3. **The list is five thin one-line rows with a single "from" price.** Takeover shows only "from €3,000" (the monthly takeover, €4,000-8,000, is invisible); AI shows only "from €8,000" (the assessment €2,500-4,000 is a separate 04 row). No audience line, no range, no terms. Compare: a 26px name + one grey sentence cannot carry "plan + takeover" or "assessment + build".
4. **Numbering/IDs drifted.** Rows are 01 AI, 02 cleanup, 03 takeover, 04 readiness (no page of its own; it is `/services/ai-integration/#agent-readiness`), 05 upkeep. The cleanup page is the only one the nav reaches.

## The "three" types
Handoff `CLAUDE.md` lists no named "three service types". "Three" comes from the three visitor types (spec.md lines 11-17) and the three Home "Symptoms" columns, which map to: **AI integration** (legacy vendors), **Codebase cleanup** (AI-built startups), **Codebase takeover** (acquirers / vendor leaving). Upkeep is the follow-on plan after any of them. Agent-readiness is step 1 of AI integration (priced EUR 2,500-4,000, build EUR 8,000-20,000). The free codebase read is the entry point to all of them (`/free-read/`). Handoff spec lists five offers incl. a separate `/services/agent-readiness`; the built site folded it into ai-integration (INH-6 era), which is consistent with this design.

## INH-6 check
Commit `1449134` "cut extra offer deliverables; EUR only" removed AUD/currency switch and per-offer deliverables on the offer pages, not Home rows or any offer. Nothing about the Services list was dropped. Existing copy on `src/pages/services/*` is intact and is reused in the new design.

## Recommended fixes (web-dev)
- Replace the Home Services rows with the new section (spec.md), data in `src/lib/services.ts`.
- `nav[0].href` -> `/#services` (or a new `/services/` index that renders the same component); fix `current` on service pages to match.
- Renumber Upkeep eyebrow on `/services/upkeep/` from `05 ·` to `04 ·` (readiness no longer a row).
