---
slug: attractions-venue-takeover
title: "Took over an attractions-software codebase from another team, and kept venues selling tickets"
offer_tag: Takeover
related_offer: codebase-takeover
industry: Venue management software (ticketing, point of sale, membership, access control)
region: Australia
loc: "550k lines"
age_years: "10"
stack: [C#, .NET, SQL Server]
team_size: "Lead + 4 engineers"
duration: "1 year 10 months (Mar 2019 – Dec 2020)"
card_metric: { value: "45", label: "days to first release from the new team" }
steps:
  - { when: "Weeks 1–2", title: "Read before touching", text: "Read-only first. Mapped how the product is built, released and deployed, and which parts venues touch every day: ticket sales, gate scans, point of sale." }
  - { when: "Weeks 3–4", title: "Find the key-person gaps", text: "Wrote down what only the outgoing people knew: release steps, customer-specific settings and third-party integrations." }
  - { when: "Month 2", title: "Shadow, then own", text: "Shipped 2 releases alongside the previous team, then took full ownership." }
  - { when: "2020", title: "Hold steady through the shutdowns", text: "When venues closed and reopened in 2020, the team shipped the changes venues needed to trade again: capacity limits and timed-entry tickets." }
decisions:
  - { type: kept, title: "The gate and point-of-sale core", text: "Old, but correct and used at every gate. Changing it would have added risk for no gain." }
  - { type: added, title: "Checks on the money paths", text: "Ticket sales and payments were covered by checks before anything around them changed." }
  - { type: deferred, title: "Framework upgrades", text: "Stability first. Upgrades waited until releases were routine." }
metrics:
  - { value: "120", label: "venues using the product", note: "Venues using the product during the engagement." }
  - { value: "45", label: "days to first release by the new team", note: "Time to the first release by the new team." }
  - { value: "2", label: "critical incidents during handover", note: "Critical incidents during the handover period." }
takeaway: "When a team leaves, the code is rarely the problem. The knowledge is. A takeover plan names the risks and the key-person gaps in two weeks, while the people who know the answers are still there."
seo_title: "Venue ticketing software takeover case study | Zubair Noor"
seo_description: "Taking over a C# venue ticketing and point-of-sale product from another team: first release by the new team in 45 days, 2 critical incidents in handover."
summary: "I led the takeover of a 10-year-old, 550k-line C# venue ticketing and point-of-sale product used by 120 venues in Australia. The new team shipped its first release in 45 days, with 2 critical incidents during the handover."
published_date: 2026-12-21
last_updated: 2026-12-22
placeholders: ["stack", "steps[1].text", "steps[2].text", "decisions[0].title", "body"]
---

An Australian maker of venue management software for tourism, leisure and attractions needed a new development team to take over its product. Venues used it for everything that touches a visitor: online and gate ticketing, point of sale, memberships and access control. If it stopped, so did the venue's income.

The codebase had been built and run by another team for years. The previous team was moving on to other work. The new team had to learn a product it had never seen, from people who were moving on, while customers kept selling tickets every day.

I led the team that took it over, working from Karachi for an Australian business.
