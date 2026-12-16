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
| Founder photo | Founder section | grey "Founder photo" slot; no asset supplied. Replace the `[data-picture-slot]` div with a 1-bit dithered image + original (hover). |
| `hello@[domain]` | Footer, contact column (unmarked) | email (settings.ts `studio.email`) |
| `[Legal entity name]` | Footer bottom bar (unmarked) | "© 2027 [Legal entity name]" (settings.ts) |
| External `#` links | See "Remaining `#` links" below | profiles not yet known |
| Domain | `astro.config.mjs` `site` | canonical URLs use `https://example.com` until the real domain exists |

## Offer: codebase cleanup (`src/pages/services/codebase-cleanup.astro`)

| Placeholder | Context |
|---|---|
| `[Industry]`, `[N]k`, `[Outcome: ...]`, `−[N]%`, `cleanup / [slug].md` | Proof card 1 (offer page only) |
| "Book a 30-minute voice call" `#` | `voiceCallHref` in `src/settings.ts`; scheduler URL unknown |
| Prices | Taken from the spec ("prices are placeholders from the go-to-market roadmap"); edit in `src/settings.ts` |

## Case studies (`src/content/case-studies/*.md`, route `src/pages/case-studies/[slug].astro`)

The made-up leisure-booking page is gone; Home, the index and every case link are driven by the collection. Home's old case-card placeholders (cards 2 and 3) no longer exist.

- All four offer pages exist (`built: true` in `src/settings.ts`), so case-study offer links resolve to `/services/<slug>/`.
- Footer placeholders (`hello@[domain]`, `[Legal entity name]`) still render on every page, including case pages.


## Free read (`src/pages/free-read/index.astro`, `thanks.astro`)

| Placeholder | Context |
|---|---|
| `[company]` | Sample document header (unmarked as in the design) |
| ~~`[Founder first name]`~~ | Removed from the form footer, thank-you text and step 02 (INH-5 QA): the copy now says "we reply by personal email", with no time promise |
| Links | Now point to `/security/`, `/security/#nda` and `/privacy/` (real draft pages). The standard NDA full text does not exist yet (see Legal pages) |
| Submission handling | `functions/_lib/free-read-handler.ts` stores/sends nothing (TODO); no confirmation email, no NDA attachment. The function is not wired to a host yet (`functions/README.md`) |

## Site-wide
| Item | Where |
|---|---|
| Domain | `astro.config.mjs` `site` / `SITE_URL`; build warns while it is `example.com`, fails with `STRICT=1` |
| og:image | Not set; needs a 1200 x 627 image per page |
| Founder photo | Add `src/assets/founder.jpg` (or .png/.webp); until then the grey "Founder photo" slot shows |

## Confirmed by Zubair 2026-12-16

Case-study values. Each value below began as a conservative round number consistent with each study's dates, team size and industry. Zubair confirmed all of them on 2026-12-16 and they stay as written. They render as normal text (no grey marking). Each file keeps its field paths in front-matter `placeholders:` for traceability. The build check still fails on any literal `[bracket]` text in case-study pages.

### ai-agents-data-software.md (published; written permission granted, no company, product or customer named)

| Field | Value used |
|---|---|
| `region` | Europe |
| `loc` | 200k lines |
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
| `loc` | 250k lines |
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
| `loc` | 300k lines |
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
| `loc` | 350k lines |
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
| `loc` | 600k lines across systems |
| `stack` | C#, .NET, SQL Server, JavaScript |
| `team_size` | Technical consultant + 6 engineers |
| `decisions[1].title` | Written runbooks for in-house staff |
| `decisions[1].text` | Operating notes for each system, so department staff can run it without the build team. |
| `metrics[1].value` | 8 |

## Resolved: founder name (INH-8)

Founder is Zubair Noor. Filled with "Zubair Noor" / "Zubair": Home founder photo caption, Home founder paragraph 1 ("I'm Zubair."), free-read sample-document signature, legal page responsible person. No founder-name placeholders remain.

## Remaining `#` links (external profiles, not yet known)

Each renders `href="#"` with `data-placeholder="<key>"` (values in `ext` in `src/settings.ts`). `qa/links.mjs` accepts only these keys and fails on any other bare `#`.

| Key | Where | Needs |
|---|---|---|
| `github` | Footer, every page | GitHub organisation URL |
| `clutch` | Footer, every page | Clutch profile URL |
| `linkedin` | Footer, every page | founder LinkedIn URL |
| `voice-call` | Footer, phone menu, hero of every offer page | scheduler URL (`voiceCallHref`) |
| `email` | Footer | `mailto:hello@[domain]` once the domain exists |
| `oss-repo` | Home, open-source card "View on GitHub" | repo URL |
| `oss-writeup` | Home, open-source card "Read the write-up" | write-up URL |

## New pages (INH-5)

Offer pages (`codebase-takeover`, `ai-integration`, `upkeep`) contain no placeholders. Prices come from `src/settings.ts` (EUR only; the site has no currency switch). Home "More about us" links to the in-page `#founder`. `/writing/` has no posts and shows an empty state.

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
- "[AI tool policy to confirm]" (security page): the old absolute "no client code goes into third-party AI tools without written consent" was softened to "we agree that with you first", because the roadmap guardrails do not say it.
- "Nothing is copied to personal devices" was dropped (roadmap says only read-only access under NDA and no copies of production data).
- Terms: "We take a limited number each month" removed (roadmap: about 3 free reads a month, which the free-read page already says).
- Terms case-study sentence now matches the case index: "scale, stack and results are real; company names withheld". Confirm that wording against each case's confidentiality position.
- Free-read page still says "We take three a month" (roadmap: "3 teams a month").
