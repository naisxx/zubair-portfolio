---
slug: legal-software-handover
title: "Took over a legal-software codebase and kept releases going for US law firms"
offer_tag: Takeover
related_offer: codebase-takeover
industry: Legal practice software (documents, docketing, case management)
region: United States
loc: "600k lines"
age_years: "15"
stack: [Java, Spring, SQL Server]
team_size: "Lead + 5 engineers"
duration: "9 months (Dec 2022 – Aug 2023)"
card_metric: { value: "12", label: "releases shipped" }
steps:
  - { when: "Weeks 1–2", title: "Map the product and its deadlines", text: "Law firms live by court deadlines, so the docketing and calendar rules came first: where they live, how they are tested, who changed them last." }
  - { when: "Month 1", title: "Take over the release", text: "Builds and releases moved from the previous team's machines into a shared pipeline owned by the new team, with every release step written down." }
  - { when: "Months 2–9", title: "Deliver the roadmap", text: "Shipped a module update, a database migration and an integration with an e-filing service, on a regular release rhythm." }
decisions:
  - { type: kept, title: "Deadline calculation rules", text: "A wrong date in legal software is a missed court deadline. These rules were pinned by checks and left alone." }
  - { type: added, title: "A written release checklist", text: "One checklist for every release, so no step lives in one person's head." }
metrics:
  - { value: "12", label: "releases shipped", note: "Counted from the release notes over the nine months." }
  - { value: "−25%", label: "open defects in the backlog", note: "Backlog count at handover compared with month nine, from the issue tracker." }
takeaway: "Some codebases carry rules where a mistake is expensive: money, health, legal deadlines. Taking them over safely means finding those rules first and putting checks around them before changing anything."
seo_title: "Legal software handover: 12 releases in 9 months | Inherit"
seo_description: "Taking over a 15-year-old legal practice codebase (docketing, documents, case management): 12 releases in nine months and 25% fewer open defects."
published_date: 2027-01-07
placeholders: ["loc", "age_years", "stack", "team_size", "card_metric.value", "steps[1].text", "steps[2].text", "decisions[1].title", "decisions[1].text", "metrics[0].value", "metrics[0].note", "metrics[1].value", "metrics[1].label", "metrics[1].note", "body"]
---

A US supplier of document, docketing and case-management software for law firms needed a development lead to take over a product team. The product, its release process and its backlog were handed over by the previous development team.

Legal software has a particular risk. The code that calculates court deadlines and tracks filings has to be right every time, and the people who understood its edge cases were moving on to other work.

Our founder led the development team for nine months, from handover to a steady release rhythm.
