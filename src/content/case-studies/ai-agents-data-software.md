---
slug: ai-agents-data-software
title: "Put AI agents into production on top of an established data product"
offer_tag: AI integration
related_offer: ai-integration
industry: Data quality and B2B software
region: United States
loc: "500k lines"
age_years: "8"
stack: [MCP]
team_size: "Lead + 1 engineer"
duration: "8 months"
card_metric: { value: "6", label: "AI workflows in production" }
steps:
  - { when: "Step 1", title: "Pick the workflows, not the model", text: "Listed the tasks users repeat most, and chose the ones where an agent could act safely: running a check, summarising a result, scheduling a recurring job." }
  - { when: "Step 2", title: "Expose safe actions", text: "Wrapped existing product functions as narrow tools the agent could call, instead of letting it touch the database." }
  - { when: "Step 3", title: "Permissions and audit", text: "Every agent action runs with the user's permissions and is logged." }
  - { when: "Step 4", title: "Ship and measure", text: "Rolled out to a small group of users first, then to everyone. Tracked tasks completed, errors and rollbacks." }
decisions:
  - { type: kept, title: "The core product", text: "No rewrite. The agents use the product the way a careful user would." }
  - { type: added, title: "Acceptance tests for agent actions", text: "Each tool has tests that run before every release." }
metrics:
  - { value: "6", label: "AI automations, workflows and agents in production", note: "Count at the time of writing." }
  - { value: "30%", label: "less time spent on repeated user tasks", note: "Reduction in time spent on repeated tasks." }
takeaway: "Customers will soon expect their software to be usable by AI agents. You don't need a new product for that. You need safe, permissioned actions on the one you have."
seo_title: "AI agents in production on an existing data product | Zubair Noor"
seo_description: "Six AI workflows in production on an established 500k-line B2B data product, built on MCP over eight months and used by customers."
summary: "I designed and led an eight-month project that put 6 AI workflows into production inside an established 500k-line B2B data product in the United States, built on MCP. The product's customers use the agents, and time spent on repeated user tasks fell by 30%."
published_date: 2026-12-21
last_updated: 2026-12-21
placeholders: ["age_years", "steps[0].text", "steps[2].text", "steps[3].text", "decisions[1].text", "body"]
---

A B2B software company with an established data product wanted AI agents inside it, so that its customers could hand repeated tasks to an assistant instead of clicking through the same screens every day.

The hard parts were the usual ones: a codebase that had grown over several years, data that must never leak between customers, and users who need to trust every action the agent takes.

I designed and led the work, and the agents are in production use today.
