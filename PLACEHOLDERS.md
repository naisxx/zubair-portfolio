# Placeholders (kept visibly marked; do not invent values)

Grey-highlighted `.ph` text unless noted "unmarked" (unmarked in the approved design too).

## Home (`src/pages/index.astro`, shared `src/components/Footer.astro`, `src/settings.ts`)

| Placeholder | Where | Context |
|---|---|---|
| `[N]` | Hero commit log, row 2 | "[N] codebases taken over" |
| `[N]` | Hero commit log, row 3 | "[N] lines of legacy code maintained" |
| `github.com/[org]/[project]` | Open-source card path line (unmarked) | repo URL |
| `[licence]` | Open-source card | licence |
| `[Project name]` | Open-source card heading (unmarked) | project name |
| `[open-source legacy .NET application]` | Open-source card description | target application |
| `[N]` x3 | Open-source card stats (unmarked) | tools exposed, tests, stars |
| `hello@[domain]` | Footer, contact column (unmarked) | email (settings.ts `studio.email`; the `studio` object now holds the site owner's name, Zubair Noor) |
| `[Legal entity name]` | Footer bottom bar (unmarked) | "© 2027 [Legal entity name]" (settings.ts) |
| External `#` links | See "Remaining `#` links" below | profiles not yet known |
| Domain | `astro.config.mjs` `site` | canonical URLs use `https://example.com` until the real domain exists |

## Offer pages and Services hub (INH-25 stage 2A)

Resolved: the cleanup proof card with `[Industry]`, `[N]k`, `−[N]%` is gone (the page now shows the real leisure-membership case study as "closest proof so far"). No bracket placeholders remain on `/services/`, the four offer pages or `/about/`.

| Item | Context |
|---|---|
| "Book a 30-minute voice call" `#` | `voiceCallHref` in `src/settings.ts`; scheduler URL unknown (hub, offer pages, About) |
| Zubair on LinkedIn `#` | `ext.linkedin`, shown on `/about/` and the footer; `sameAs` in JSON-LD stays empty until it is a real https URL |
| Prices | Drafts under test; edit in `src/settings.ts` (hub, offer pages, meta and JSON-LD all read it) |
| Education / PSEB on `/about/` | Built but off (`showEducation = false` in `src/pages/about.astro`) until Zubair answers D13 |
| "NDA on request" | Used on all offer pages (D3 safe wording). The shared footer band still says "Read-only access under NDA" and the "Under NDA" sticker; change `src/components/Footer.astro` once D3 is decided |
| Cleanup case study | None exists yet; the proof section borrows the leisure modernisation study |

## Case studies (`src/content/case-studies/*.md`, route `src/pages/case-studies/[slug].astro`)

The made-up leisure-booking page is gone; Home, the index and every case link are driven by the collection. Home's old case-card placeholders (cards 2 and 3) no longer exist.

- All four offer pages exist (`built: true` in `src/settings.ts`), so case-study offer links resolve to `/services/<slug>/`.
- Footer placeholders (`hello@[domain]`, `[Legal entity name]`) still render on every page, including case pages.


## Free read (`src/pages/free-read/index.astro`, `thanks.astro`)

| Placeholder | Context |
|---|---|
| `[company]` | Sample document header (unmarked as in the design) |
| ~~`[Founder first name]`~~ | Removed from the form footer, thank-you text and step 02 (INH-5 QA): the copy now says "I reply by personal email", with no time promise |
| Links | Now point to `/security/`, `/security/#nda` and `/privacy/` (real draft pages). The standard NDA full text does not exist yet (see Legal pages) |
| Submission handling | `functions/_lib/free-read-handler.ts` stores/sends nothing (TODO); no confirmation email, no NDA attachment. The function is not wired to a host yet (`functions/README.md`) |

## Site-wide
| Item | Where |
|---|---|
| Domain | `astro.config.mjs` `site` / `SITE_URL`; build warns while it is `example.com`, fails with `STRICT=1` |
| og:image | Not set; needs a 1200 x 627 image per page (all pages, incl. `/services/` and `/about/`) |

## Confirmed by Zubair 2026-12-16

Case-study values. Each value below began as a conservative round number consistent with each study's dates, team size and industry. Zubair confirmed all of them on 2026-12-16 and they stay as written. They render as normal text (no grey marking). Each file keeps its field paths in front-matter `placeholders:` for traceability. The build check still fails on any literal `[bracket]` text in case-study pages.

### ai-agents-data-software.md (published; written permission granted, no company, product or customer named)

| Field | Value used |
|---|---|
| `region` | United States (updated 2026-12-17) |
| `loc` | 500k lines (updated 2026-12-17) |
| `age_years` | 8 |
| `stack` | Python, TypeScript, an LLM API, MCP |
| `team_size` | Lead + 3 engineers |
| `duration` | 8 months |
| `card_metric.value` | 6 |
| `steps[0].text` | Listed the tasks users repeat most, and chose the ones where an agent could act safely: running a check, summarising a result, scheduling a recurring job. |
| `steps[3].text` | Rolled out to a small group of users first, then to everyone. Tracked tasks completed, errors and rollbacks. |
| `metrics[0].value` | 6 |
| `metrics[0].note` | Count at the time of writing. |
| `metrics[1].value` | 30% |
| `metrics[1].label` | less time spent on repeated user tasks |
| `metrics[1].note` | Task timings before and after rollout, on a sample of users. |
| body (situation) | Both situation paragraphs (generic product / hard-parts text) |

### attractions-venue-takeover.md

| Field | Value used |
|---|---|
| `loc` | 550k lines (updated 2026-12-17) |
| `age_years` | 10 |
| `stack` | C#, .NET, SQL Server |
| `team_size` | Lead + 4 engineers |
| `card_metric.value` | 45 |
| `steps[1].text` | Wrote down what only the outgoing people knew: release steps, customer-specific settings and third-party integrations. |
| `steps[2].text` | Shipped 2 releases alongside the previous team, then took full ownership. |
| `steps[3].text` | When venues closed and reopened in 2020, the team shipped the changes venues needed to trade again: capacity limits and timed-entry tickets, with releases kept on schedule. |
| `decisions[0].title` | The gate and point-of-sale core |
| `metrics[0].value` | 120 |
| `metrics[0].note` | Customer count at the time, rounded down. |
| `metrics[1].value` | 45 |
| `metrics[2].value` | 2 |
| `metrics[2].label` | critical incidents during handover |
| `metrics[2].note` | Counted from the incident log over the handover period. |
| body (situation) | "The previous team was moving on to other work." |

### legal-software-handover.md

| Field | Value used |
|---|---|
| `loc` | 600k lines (updated 2026-12-17) |
| `age_years` | 15 |
| `stack` | Java, Spring, SQL Server |
| `team_size` | Lead + 5 engineers |
| `card_metric.value` | 12 |
| `steps[1].text` | Builds and releases moved from the previous team's machines into a shared pipeline owned by the new team, with every release step written down. |
| `steps[2].text` | Shipped a module update, a database migration and an integration with an e-filing service, on a regular release rhythm. |
| `decisions[1].title` | A written release checklist |
| `decisions[1].text` | One checklist for every release, so no step lives in one person's head. |
| `metrics[0].value` | 12 |
| `metrics[0].note` | Counted from the release notes over the nine months. |
| `metrics[1].value` | −25% |
| `metrics[1].label` | open defects in the backlog |
| `metrics[1].note` | Backlog count at handover compared with month nine, from the issue tracker. |
| body (situation) | "The product, its release process and its backlog were handed over by the previous development team."; "moving on to other work"; "a steady release rhythm" |

### leisure-membership-modernisation.md

| Field | Value used |
|---|---|
| `title` | Rebuilt a 12-year-old leisure membership platform for the web, without stopping the old one |
| `loc` | 650k lines (updated 2026-12-17) |
| `age_years` | 12 |
| `card_metric.value` | 300 |
| `steps[3].text` | The existing product kept its release schedule while the new one was built beside it. Customers moved across in groups, starting with the operators who had asked for web access. |
| `decisions[2].title` | Back-office reporting screens |
| `decisions[2].text` | Left on the old stack for the first release. They were used least and carried the most risk to move. |
| `metrics[0].value` | 300 |
| `metrics[0].note` | Customer count at the time, rounded down. |
| `metrics[2].value` | 50% |
| `metrics[2].label` | of the business layer covered by automated tests |
| `metrics[2].note` | Line coverage reported by the build server at the first release of the new version. |
| body (situation) | "desktop-first"; "Customers wanted to use it from a browser" |

### public-sector-erp-longevity.md

| Field | Value used |
|---|---|
| `loc` | 800k lines across systems (updated 2026-12-17) |
| `stack` | C#, .NET, SQL Server, JavaScript |
| `team_size` | Technical consultant + 6 engineers |
| `decisions[1].title` | Written runbooks for in-house staff |
| `decisions[1].text` | Operating notes for each system, so department staff can run it without the build team. |
| `metrics[1].value` | 14 (updated 2026-12-17; Zubair: 14 government systems) |

## Resolved: founder name (INH-8)

Founder is Zubair Noor. Filled with "Zubair Noor" / "Zubair": Home founder paragraph 1 ("I'm Zubair."), free-read sample-document signature, legal page responsible person. No founder-name placeholders remain.

## Remaining `#` links (external profiles, not yet known)

Each renders `href="#"` with `data-placeholder="<key>"` (values in `ext` in `src/settings.ts`). `qa/links.mjs` accepts only these keys and fails on any other bare `#`.

| Key | Where | Needs |
|---|---|---|
| `github` | Footer, every page | GitHub organisation URL |
| `clutch` | Footer, every page | Clutch profile URL |
| `linkedin` | Footer, every page | Zubair's LinkedIn URL |
| `voice-call` | Footer, phone menu, hero of every offer page | scheduler URL (`voiceCallHref`) |
| `email` | Footer | `mailto:hello@[domain]` once the domain exists |
| `oss-repo` | Home, open-source card "View on GitHub" | repo URL |
| `oss-writeup` | Home, open-source card "Read the write-up" | write-up URL |

## New pages (INH-5)

Offer pages (`codebase-takeover`, `ai-integration`, `upkeep`) contain no placeholders. Prices come from `src/settings.ts` (EUR only; the site has no currency switch). Home "More about Zubair" links to the in-page `#founder` (class and id names kept). `/writing/` has no posts and shows an empty state.

### Legal pages (`/privacy/`, `/terms/`, `/security/`, `/legal/`): all carry a visible "Draft — pending review" note; placeholders use `.ph`

| Placeholder | Page |
|---|---|
| `[Legal entity name]` | privacy, terms, legal |
| `hello@[domain]` | privacy, security, legal |
| `[retention period for enquiries]` | privacy |
| `[hosting provider]`, `[email provider]` | privacy |
| `[date]` (last updated) | privacy |
| `[IP ownership terms to confirm]` | terms |
| `[Governing law and venue]` | terms |
| `[NDA term]`, `[standard NDA text pending review]` | security (#nda) |
| `[Registered address]`, `[Registration number]`, `[VAT ID, if any]` | legal |

Statements to confirm with a lawyer: 30-day deletion after the read (taken from the existing free-read FAQ), 2-week fix warranty, liability capped at fee, cookieless analytics (none installed yet; the privacy page says the provider will be named before any is added).

## Before launch (INH-5 QA fixes)

- **Remove noindex at launch.** `/legal/`, `/privacy/`, `/terms/`, `/security/` are `noindex,follow` via the `noindex` prop on `BaseLayout` (set in `src/components/LegalPage.astro`). Remove that prop once the pages are reviewed and final. `/writing/` is noindex only while it has zero posts (`noindex={posts.length === 0}`), so it clears itself with the first post.
- **Turnaround time.** The roadmap gives no turnaround for the free read, so no time promise is shown anywhere (the old "5 working days" and "within one working day" are removed). `[turnaround to confirm]` (terms) is the only place left. Decide a real figure, then add it consistently to the free-read page, home, offers, footer band and terms.
- **Retention period.** One statement: security page "[retention period to confirm] after the read", privacy page "[retention period to confirm]" for enquiry details. The old "30 days" claim is gone. The site form stores nothing yet.

### To confirm with lawyer

- Retention periods (above) and that the deletion statement matches what is actually stored once INH-1 stores anything.
- "[AI tool policy to confirm]" (security page): the old absolute "no client code goes into third-party AI tools without written consent" was softened to "I agree that with you first", because the roadmap guardrails do not say it.
- "Nothing is copied to personal devices" was dropped (roadmap says only read-only access under NDA and no copies of production data).
- Terms: "I take a limited number each month" removed (roadmap: about 3 free reads a month, which the free-read page already says).
- Terms case-study sentence now matches the case index: "scale, stack and results are real; company names withheld". Confirm that wording against each case's confidentiality position.
- Free-read page and hub still say "I take three a month" (was "We"; capacity claim now describes one person, Zubair to confirm) (roadmap: "3 teams a month").

## Home v2 (INH-17, in progress; steps 1 to 3 built)

The v1 hero commit log (with its two `[N]` placeholders) was replaced by the red-pen hero in step 2, so those two rows no longer exist.

### Optional later upgrades

| Item | Where | Note |
|---|---|---|
| Handwritten signature | Hero margin (bottom note) and About section | Both render `Zubair` as live text in Caveat 600 (`<PenNote>`). No handwriting SVG exists. Optional later upgrade: a scan or trace of Zubair's real signature as an SVG, swapped in for the text. |
| Cleanup numbers | Cleanup section (`src/components/CleanupScrub.astro`, `src/scripts/cleanup.ts`) | 400,212 to 141,880 lines stay labelled "illustrative", and the C# file is the design's illustrative code. Checked `src/content/case-studies/`: none of the five studies is a cleanup case (offer tags: AI integration, Takeover x2, Modernisation x2), so there are no real cleanup figures to compare or swap in. Option: once a cleanup case exists, replace FROM/TO in `cleanup.ts` and the static numbers in the component with its figures and drop the "illustrative" label. |
| Case-card underline | Home Cases, first card | The design underlined "zero downtime" in a made-up takeover title. That phrase is not in any case study, so the underline sits on "without stopping" (from the leisure-membership title). Change via the `underline` prop in `index.astro`. |
| Fonts | `src/styles/fonts/caveat-latin-{600,700}-normal.woff2`, licence `caveat-OFL-LICENSE.txt` | Self-hosted from the @fontsource/caveat devDependency (SIL OFL 1.1). Only 600 is used so far. |

### Needs Zubair's approval

Pen-note copy was built exactly as in the design and must be approved or edited by Zubair. Nothing has been published.

| # | Where | Copy | Flag |
|---|---|---|---|
| 1 | Hero margin note 1 | "Nobody rewrites a 15-year-old system and keeps their weekends." | Uses 15 years; the About copy says 16+ years of experience (a different fact, but check the wording). |
| 2 | Hero margin note 2 (arrow) | "the whole business, in two words" | none |
| 3 | Hero margin note 3 | "Price and target in writing, before I start." | Pay-on-results promise: confirm it is the real offer. |
| 4 | Hero margin note 4 | "I read before I touch. Always." | none |
| 5 | Hero signature and About signature | "Zubair" | Handwriting upgrade optional. |
| 6 | Hero pills | "read-only access", "under NDA", "no production data" | "under NDA": see NDA findings below. |
| 7 | Hero sub, circled | "Fixed prices. Paid on results." | "Paid on results" promise (same as #3). |
| 8 | Symptoms card 02 note | "most of my calls right now" | **Possibly unsupported.** The site has not launched, so there are no calls yet. Rewrite or remove unless true. |
| 9 | Services note + down arrow | "Not sure? Most teams start with the cleanup" | Implies a customer base; there are no customers yet. Likely unsupported as written. |
| 10 | Process step 01 note | "You can stop after this one. Really." | none |
| 11 | Cases, first card underline | "without stopping" | Underline only, no new copy. |
| 12 | Services row 02 circle | "from €3,500" | Price is a draft under test. |
| 13 | Teal band, body | "Send me your repo. You get a 2-page written read in 5 working days. Read-only access to a named account, under NDA, deleted within 30 days. No call needed unless you want one." | **Conflicts with the legal pages**: "deleted within 30 days" (security/privacy say "[retention period to confirm]"), "5 working days" (no live page promises a turnaround), "under NDA" (NDA text not written). Also differs from the v1 band, which said "Read-only access under NDA. No call needed unless you want one." |
| 14 | Teal band, command and stamp | "$ git clone your-repo --read-only", "READ-ONLY" | none |
| 15 | Teal band, promise row | "read-only access · under NDA · no production data, ever · paid on results" | "under NDA" and "paid on results" promises (see flags above) |
| 16 | Cases heading | "Cases" (the design says "Takeovers") | Heading word kept as v1; the three cards are real case studies of mixed offer types. Decide the word. |
| 17 | Teal band CTA | Compact pill button | The design markup would stretch it across the column; built compact. Confirm. |
| 18 | Cases, first card underline | "without stopping" | Replaces the design's "zero downtime", which is in no case study. |

### NDA / retention consistency check (flagged, NOT resolved)

- **"deleted within 30 days"** (band body): conflicts with `/security/` Deletion, which says "deleted [retention period to confirm] after the read", and with `/privacy/` ("[retention period to confirm]"). No page commits to 30 days. Needs a decision, then all pages must match.
- **"under NDA"** (hero pill, band, band promise row): consistent with `/security/`, `/privacy/`, `/terms/` and the free-read page, which all say work is under NDA. BUT the NDA text does not exist yet (`/security/#nda`: "[standard NDA text pending review]", "[NDA term]").
- **Thanks page** (`/free-read/thanks/`): INH-5 QA removed its NDA and confirmation-email promise. It now says "I will reply by personal email... No confirmation email is sent automatically." It does not mention the NDA. The free-read page step 02 still says we reply "with read-only access instructions and the NDA", and the band says "No call needed"; neither is contradicted by thanks, but the thanks page is silent on the NDA while every other page promises it.
- **"2-page written read in 5 working days"** (band body; also the design's step 01 text, which was not added to Home): no live page states a 5-day turnaround (INH-5 QA removed time promises; `/free-read/thanks/` makes none). Confirm before using it.

## SEO infrastructure (INH-25 stage 1)

| Placeholder | Where | Context |
|---|---|---|
| `https://example.com` | `site` in `astro.config.mjs` (env `SITE_URL`) -> `siteUrl` in `src/settings.ts` | Single canonical base for canonical, og:url, sitemap.xml, robots.txt Sitemap line and all JSON-LD URLs. Set `SITE_URL` in the production build (STRICT=1 fails the build while it is still example.com). |
| `sameAs` in Organization/Person JSON-LD | `src/lib/jsonld.ts` | Lists LinkedIn, GitHub and Clutch only once `ext.*` in `settings.ts` hold real https URLs. |
| og:image | `BaseLayout` prop `ogImage` | Not set on any page until the designer supplies 1200 x 627 images. |
| Home open-source section | `src/pages/index.astro` | Now the honest "in progress" version (no stats, no repo button). D6 recommended hiding it; kept because the header and footer link to `#open-source`. Hide it together with those two links when the nav is reworked. |

## Writing articles (INH-31)

| Item | Context |
|---|---|
| `published_date: 2027-01-07` on all four articles in `src/content/writing/` | Proposal, same date as the case studies. Zubair to confirm or change per article. |

## Rebrand to Zubair Noor's own site (2026-12-19)

The Inherit studio wording is gone from `src/` and `public/`: the site speaks as one person ("I"), with the title "Senior software architect". Prices, offers, URLs, case study facts and past team sizes are unchanged. JSON-LD is now one `Person` node (Zubair Noor) on every page plus `WebSite`; services are provided by the person, no `Organization`, `founder` or `worksFor`.

Judgement calls for Zubair:

| Where | What I did | Check |
|---|---|---|
| Free-read page, hub | Kept "I take three a month" (was "We take three a month"). | Capacity claim for one person; confirm or remove. |
| Services hub, takeover page | Takeover is "I lead the takeover alongside your engineers". "Who does the work?" is answered "I do, personally." | Matches the brief. |
| Footer and phone menu | "Working with teams in Europe and Australia" kept (describes clients). | none |
| Footer, legal, privacy, terms | Legal entity placeholder `[Legal entity name]` kept; privacy and terms now say the site is run by Zubair Noor (placeholder entity). | Lawyer: who is the contracting party (person or a company). |
| Terms | Liability cap, 2-week fix warranty and IP clause now read as one person's ("My total liability..."). | Lawyer review: a personal liability cap and warranty from an individual may not mean the same as a company's. |
| Privacy | "Who I am", processors line says only Zubair handles requests. | Lawyer: controller wording for an individual. |
| About | "Team" fact row removed; "How Inherit works" is now "How I work". | none |
| Favicon | "I" mark changed to "Z" in the same style. | none |
| Free-read form messages | "Please tell us your name" is now "Please tell me your name" (and similar). Logic untouched. | none |
