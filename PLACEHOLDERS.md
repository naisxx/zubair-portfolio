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
