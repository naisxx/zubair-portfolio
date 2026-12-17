---
slug: ai-agents-data-software
title: "Put AI agents into production on top of an established data product"
offer_tag: AI integration
related_offer: ai-integration
industry: Data quality and B2B software
region: United States
loc: "500k lines"
age_years: "8"
stack: [Python, TypeScript, an LLM API, MCP]
team_size: "Lead + 3 engineers"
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
  - { value: "30%", label: "less time spent on repeated user tasks", note: "Task timings before and after rollout, on a sample of users." }
takeaway: "Customers will soon expect their software to be usable by AI agents. You don't need a new product for that. You need safe, permissioned actions on the one you have."
seo_title: "AI agents in production on an existing data product | Inherit"
seo_description: "Six AI workflows put into production on an established B2B data product: safe, permissioned actions on the existing codebase, no rewrite."
published_date: 2027-01-07
placeholders: ["region", "loc", "age_years", "stack", "team_size", "duration", "card_metric.value", "steps[0].text", "steps[3].text", "metrics[0].value", "metrics[0].note", "metrics[1].value", "metrics[1].label", "metrics[1].note", "body"]
---

A B2B software company with an established data product wanted AI agents inside it, so that its users could hand repeated tasks to an assistant instead of clicking through the same screens every day.

The hard parts were the usual ones: a codebase that had grown over several years, data that must never leak between customers, and users who need to trust every action the agent takes.

Our founder designed and led the work, and the agents are in production use today.
