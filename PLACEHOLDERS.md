# Placeholders (kept visibly marked; do not invent values)

Grey-highlighted `.ph` text unless noted "unmarked" (unmarked in the approved design too).

## Home (`src/pages/index.astro`, shared `src/components/Footer.astro`, `src/settings.ts`)

| Placeholder | Where | Context |
|---|---|---|
| `[N]` | Hero commit log, row 2 | "[N] codebases taken over" |
| `[N]` | Hero commit log, row 3 | "[N] lines of legacy code maintained" |
| `[Industry]` | Case card 2 and 3, meta line | "[Industry] · [N]k lines · AI-built" |
| `[N]k` | Case card 2 and 3, meta line | lines of code |
| `[N]` | Case card 3, meta line | "yrs" (age of codebase) |
| `[Outcome: what got smaller, in how long, with what unchanged]` | Case card 2 title | cleanup case study headline |
| `−[N]%` | Case card 2 metric (unmarked) | "lines, counted with cloc" |
| `[Outcome: what agents can now do, without a rewrite]` | Case card 3 title | AI-integration case study headline |
| `[N]` | Case card 3 metric (unmarked) | "tools exposed to agents" |
| `cleanup / [slug].md`, `ai-integration / [slug].md` | Case card tabs 2 and 3 (unmarked) | file-tab labels |
| `github.com/[org]/[project]` | Open-source card path line (unmarked) | repo URL |
| `[licence]` | Open-source card | licence |
| `[Project name]` | Open-source card heading (unmarked) | project name |
| `[open-source legacy .NET application]` | Open-source card description | target application |
| `[N]` x3 | Open-source card stats (unmarked) | tools exposed, tests, stars |
| `[Founder name]` | Founder photo caption (unmarked) | caption |
| `[Founder first name]` | Founder paragraph 1 | "I'm [Founder first name]." |
| Founder photo | Founder section | grey "Founder photo" slot; no asset supplied. Replace the `[data-picture-slot]` div with a 1-bit dithered image + original (hover). |
| `hello@[domain]` | Footer, contact column (unmarked) | email (settings.ts `studio.email`) |
| `[Legal entity name]` | Footer bottom bar (unmarked) | "© 2027 [Legal entity name]" (settings.ts) |
| `#` links | Footer/Home: AI integration, Takeover, Agent-readiness, Upkeep, Writing, GitHub, Clutch, LinkedIn, voice call, Privacy, Terms, Legal notice, Security, More about us, View on GitHub, Read the write-up | targets not yet decided or built |
| Domain | `astro.config.mjs` `site` | canonical URLs use `https://example.com` until the real domain exists |

## Offer: codebase cleanup (`src/pages/services/codebase-cleanup.astro`)

| Placeholder | Context |
|---|---|
| `[Industry]`, `[N]k`, `[Outcome: ...]`, `−[N]%`, `cleanup / [slug].md` | Proof card 1 (same as Home case card 2) |
| `[an open-source AI-built project]` | Teardown teaser title |
| Teardown link `#` | "Read the teardown": writing section not built |
| "Book a 30-minute voice call" `#` | `voiceCallHref` in `src/settings.ts`; scheduler URL unknown |
| Prices | Taken from the spec ("prices are placeholders from the go-to-market roadmap"); edit in `src/settings.ts` |

## Case study: leisure booking (`src/pages/case-studies/leisure-booking.astro`)

| Placeholder | Context |
|---|---|
| `[N] weeks` | Situation: weeks of handover left |
| `[the vendor's own infrastructure]` | Situation: where builds ran |
| `[the client's CI]` | Day 13-20 step |
| `[The part you chose not to touch]` | "kept as is" decision card |
| `[uptime monitoring]` | Result 1 note: source of the downtime figure |
| `[N]` | Result 2 note: months after takeover |
| Related card: `[Industry]`, `[N]k`, `[N]`, `[Outcome: ...]`, `[N]` tools | AI-integration card (same as Home) |
| "See the codebase takeover offer", "Plan from" teaser `#` | Takeover offer page not built |
| Whole page numbers | 400k lines, 12 yrs, 30 days, 6 to 2 weeks, zero downtime, 1 + 3 engineers come from the approved design; spec calls them placeholders to replace with defensible numbers |

## Free read (`src/pages/free-read/index.astro`, `thanks.astro`)

| Placeholder | Context |
|---|---|
| `[company]` | Sample document header (unmarked as in the design) |
| `[Founder name]` | Sample document signature (unmarked) |
| `[Founder first name]` | Form footer, thank-you text, step 02 of "what happens next" (unmarked) |
| Links `#` | "How we handle your code", "Read our standard NDA", "privacy policy", "Security and confidentiality": pages/PDF not built |
| Submission handling | `src/pages/api/free-read.ts` stores/sends nothing (TODO); no confirmation email, no NDA attachment |

## Site-wide
| Item | Where |
|---|---|
| Domain | `astro.config.mjs` `site` / `SITE_URL`; build warns while it is `example.com`, fails with `STRICT=1` |
| og:image | Not set; needs a 1200 x 627 image per page |
| Founder photo | Add `src/assets/founder.jpg` (or .png/.webp); until then the grey "Founder photo" slot shows |
| Footer and menu `#` links | Services (AI integration, takeover, agent-readiness, upkeep), Writing, GitHub, Clutch, LinkedIn, voice call, Privacy, Terms, Legal notice, Security |
