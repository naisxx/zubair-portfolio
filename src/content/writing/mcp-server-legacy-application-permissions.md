---
slug: mcp-server-legacy-application-permissions
draft: false
title: "MCP on an old product is a permissions problem"
description: "Putting AI agents on a 15-year-old product is mostly about who may do what. Read-only first, then scoped writes, every call logged."
published_date: 2027-01-07
related_case: ai-agents-data-software
related_offer: ai-integration
---

On an agent project I led, inside an established data product of about 500k lines, the agent never touched the database. It called narrow tools wrapped around functions the product already had. Every action ran with the permissions of the user who asked for it, and every action was logged.

Those three decisions are where I would start on any product that is ten or fifteen years old. The choice of model can wait. Older products often have a habit that agents expose quickly: they enforce their rules in the screens.

## The screen was doing more work than you think

Picture a typical older business application. A clerk opens an invoice. The Refund button is missing, because clerks may not issue refunds. The rule works, and it has worked for years.

Now look for where the rule lives. It may be in the function that issues the refund. It may also be one line in the page that hides the button, with nothing behind it. As long as people could only reach the function through the page, the two were equivalent.

An agent has no page. It calls the function. If the check was in the screen, the agent walks past it without knowing it was there, and your logs show nothing unusual.

The same goes for rules that were never written as permissions at all. The customer drop-down listed only your region. The report screen always added a tenant filter. The form wouldn't submit without a reason code. Each was a control, and each lived in a user interface you are about to bypass.

This is why I call it a permissions problem. Standing up a Model Context Protocol (MCP) server is well documented. Finding every rule your screens enforce in silence is not, because only your codebase knows.

## What the protocol gives you, and what it leaves to you

The specification is clear about the division of labour. I am working from the version dated 28 July 2026, the current one at the time of writing.

Authorisation is [optional for MCP implementations](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization). When an HTTP server supports it, the server acts as an OAuth 2.1 resource server. It must check that each access token was issued for it, and it must not accept any other. When a token lacks a scope, the server should answer with a 403 and name the scope that is missing, so the client can ask the user for more. Servers that run locally over standard input and output are told to take credentials from their environment instead.

That decides who is knocking and which doors they were promised. It doesn't know that a clerk may refund up to a limit, or that this clerk looks after two sites out of nine. The project's own [security guidance](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) lists, among common mistakes, treating the scopes claimed in a token as sufficient without authorisation logic on the server.

Three more points are easy to miss.

- **Tool annotations are not controls.** A tool can be described as read-only, but the [tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) tells clients to treat annotations as untrusted unless the server is trusted. Read-only has to be true in your code.
- **You cannot forward the user's token.** It is tempting to take the token the agent sent and pass it to your existing API. The specification [forbids it](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations). If your API takes tokens, the server needs a separate one for that call, which means deciding how the user's identity travels with it. Standards such as [OAuth token exchange](https://datatracker.ietf.org/doc/html/rfc8693) exist for this. An older product with its own session system will need some design work.
- **The server has duties of its own.** It must validate inputs, implement access controls, limit call rates and sanitise what it returns.

In short, the protocol can carry a user's identity to your door. What that user may do once inside is still your product's job.

## The service account shortcut

The quickest integration gives the agent one technical account with broad rights. It demos beautifully. Every question gets an answer, because the account can see everything.

It also creates a user who doesn't exist in your customer's organisation, with more access than anyone who does. On a multi-tenant product, the only thing between one customer's data and another's is then whatever the agent was told in a prompt. A prompt is a request. It is not a boundary.

The rule I use is short: an agent may do only what the person asking could do by hand. If the product can't apply that rule today, that is your first piece of work, and it is worth doing even if you never ship an agent.

## An order that keeps the risk small

This is the sequence I would recommend for an older product. Picking the workflows before the model and wrapping existing functions are how the project above was done. The staging from read to write is general advice.

**1. Choose the tasks before the technology.** List what users repeat most. Take the ones where a wrong answer is visible and cheap. Looking up an order status is a good candidate. Changing a price list is not.

**2. Find where each rule lives.** For every candidate, trace the path from screen to database and write down each check on the way. Mark the ones that exist only in the interface. Move those into the business layer, where every caller meets them, people included.

**3. Wrap functions, not tables.** Each tool should call something the product already does, with its validation and its side effects intact. "Find overdue invoices for a customer" is a tool. "Run this SQL" is a way to give up on permissions entirely.

**4. Ship read-only first.** Looking up, summarising and checking are useful on the first day and cannot change a record. They can still leak one, so test the boundary before the feature. Ask as a user from tenant A for a record in tenant B, and check that the refusal doesn't confirm the record exists.

**5. Add writes one at a time.** Each write gets its own scope, its own limit and its own test. Start with actions that can be undone. Where money or a customer message is involved, show the person what is about to happen and wait for a yes. The specification also asks clients to prompt for confirmation on sensitive operations, but the client may be someone else's software. Keep your own check on the server.

**6. Widen the audience slowly.** A small group of real users will word things in ways your tests did not. Let them do it while the list of tools is still short.

## Log it as if you will be asked

Sooner or later a customer will ask, "Why did this change, and who did it?" With an agent involved, "the user did" is only half of the answer.

For every call I would record:

- the user, and the assistant or client acting for them
- the tool, and the inputs it received
- which permission check ran, and what it decided
- the result, or the reason for the refusal
- the time, and a reference that ties together all the calls in one request
- for writes, the value before and after, or how to reverse it

Keep refusals as carefully as successes. A run of refused calls tells you that users want something you haven't exposed, or that someone is testing the fence. Be careful about what goes in as well: a log full of personal data is a new place to leak it, so reference records by identifier where you can.

The specification suggests that clients log tool usage for audit. Do it on your side regardless. When a customer calls, you will need a record you control.

## Test the tools, not the conversation

The wording an agent produces will vary. The tools underneath it must not. On the project I described, each tool had tests that ran before every release.

For a permissioned tool, I would want at least these four to pass:

- an allowed user gets the right result
- a user without the permission is refused
- a user from another tenant is refused, and learns nothing from the refusal
- a malformed or out-of-range input is rejected before it reaches the business logic

Three of the four check that something does not happen. That is about the right proportion for this kind of work. It also gives you a fair definition of done: when those tests pass, the tool is ready, however impressive or dull the demo looks.

## What this costs

It takes longer than the demo. The service account version would be running while you are still tracing rules through old screens. You may also find that a check you assumed was there has been missing for years, and that people have simply been polite about it.

Most of the work survives a change of fashion, though. Rules moved out of the screens and into the business layer serve your web client, your mobile app, your partners' integrations and whatever replaces MCP. On that data product the core stayed as it was, with no rewrite, and the agents used it the way a careful user would. The [case study](/case-studies/ai-agents-data-software/) describes the approach.

If your customers have started asking for this, take one workflow and trace its rules from the screen to the database. An afternoon of that will tell you more about your readiness than a vendor demo. If you would rather have someone do it across the product, our [AI integration work](/services/ai-integration/) starts with an assessment of which workflows are worth exposing, where the permission checks belong and what a build would cost. A [free 2-page read](/free-read/) of the codebase comes before that.
