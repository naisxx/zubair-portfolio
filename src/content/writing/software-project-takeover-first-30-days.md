---
slug: software-project-takeover-first-30-days
draft: false
title: "First 30 days of taking over a software project"
description: "Read before touching, find what only the old team knows, ship alongside them, then own it. A week-by-week order for the first 30 days of a takeover."
published_date: 2027-01-07
related_case: attractions-venue-takeover
related_offer: codebase-takeover
---

In March 2019 I led the team that took over a product of about 550k lines, built by another team. It sold tickets, ran the tills, managed memberships and controlled the gates at visitor attractions. The first two weeks were read-only.

That is hard to defend in a status meeting. A new team has arrived, people want to see progress, and you are reporting that you have read things. I would do it the same way again. If software like that stops, the venue stops taking money, and on day one a new team cannot tell which change would do it.

Over nearly nine years I took on five product codebases inside a software group that buys mature vertical products. All of them were running businesses before I arrived. This is the order of work I would give to anyone facing their first one. Where I describe what happened on a project, I say so. The rest is advice.

## Before day one: secure the access

Do this while the contract with the outgoing team is still in force, and before anyone opens the code.

- **Source.** Every repository, with its full history, in an account your company owns.
- **Build and release.** The pipeline, the signing keys, the app store accounts, and any machine under someone's desk that turns out to be the build server.
- **Running system.** Hosting, databases, DNS, certificates, monitoring and backups.
- **Third parties.** Payment, email, maps and tax services, with a note of whose name and whose card are on each account.

Ask for proof rather than a list. "We have the backups" means little until somebody has restored one. A backup you have never restored is a hope.

Agree one more thing in writing: how many hours of the outgoing people's time you have, and until which date. That number sets the pace of everything below.

## Weeks 1 and 2: read before touching

The purpose of reading is to find out where a mistake would be expensive. You are not trying to understand the whole codebase. On a product of this size you won't, and you don't need to.

On the attractions product we mapped two things. The first was how it was built, released and deployed. The second was which parts the venues touched every day: ticket sales, gate scans and point of sale. Those two maps told us where to be careful.

For your own project, try to finish week 2 with these on paper:

- **The release path.** Every step from a commit to a customer using it, including the manual ones.
- **The daily path.** The three or four things customers do all day, traced through the code.
- **The expensive rules.** Where money, dates, stock or entitlements are calculated. There is often more than one place, and the places do not always agree.
- **The churn.** The files that change most often in the history. Frequent change marks either active development or an old wound, and a short conversation will tell you which.
- **The database.** Table names and constraints often explain a business more honestly than the documentation does.

Run the product yourself as well. Set it up from nothing on a clean machine and note every place you had to ask someone. Each question marks a gap in the documentation, and for now the person with the answer is still there.

You will be tempted to fix things. Keep a list instead. Some of what looks wrong in week 1 has a reason behind it, and the reason often belongs to a customer.

## Weeks 3 and 4: find the key-person gaps

By now you know enough to ask useful questions. That is why this comes second. If you book the knowledge-transfer sessions for the first week, the outgoing team will talk and you will nod. After two weeks of reading, you can ask why a job runs twice on Sundays.

Three areas are worth most of the time you have:

- **Release knowledge.** The step that is always done but was never written down.
- **Customer-specific behaviour.** Settings, flags and exceptions that exist for one account.
- **Integrations.** What the other side really sends, as opposed to what their documentation says, and who to call when it stops.

Don't ask "is there anything else we should know?". Nobody can answer that. Ask about events: the last outage, the last release that was rolled back, the customer who phones most, the change they always wanted to make and never dared to. People remember incidents far better than they remember architecture.

Write the answers in the repository next to the code they describe. Record the reason along with the rule. A rule without a reason gets deleted by the next tidy-minded engineer, who may well be you.

The [Software Sustainability Institute's handover guide](https://www.software.ac.uk/guide/help-my-developer-running-away) makes another point worth taking: introduce the contacts, as well as the code. The person at the payment provider who picks up the phone is part of the system.

## Put checks around the money before changing anything near it

At some point during this month somebody will need a change. Before it is made, pin the behaviour around it.

On the attractions product, ticket sales and payments were covered by checks before anything around them changed. Those checks don't need to be elegant. They need to record what the system does today, including anything strange, and tell you when that moves. A handful of end-to-end checks on the paths that carry money is worth more at this stage than a thousand unit tests on helper functions.

The same idea applies wherever a mistake is costly. On a legal product I took over later, a wrong date could mean a missed court deadline. The deadline rules were pinned by checks and left alone.

## What to refuse in the first month

The reading gives you a list of problems. The pressure to act on it arrives at about the same time. I would turn down three requests.

**Upgrading the framework.** It touches everything, so it can break anything, and you don't yet know what normal looks like. On the attractions product, framework upgrades waited until releases were routine. The cost was that the framework stayed old for longer. I think that was the right trade.

**Rewriting the ugly part.** Ugly code that has been correct for years is an asset with poor presentation. Find out whether it is fragile or only unpleasant to read. Fragile code breaks when its neighbours change. Unpleasant code just sits there, working.

**Committing to the old roadmap.** Dates promised by the previous team were based on knowledge you don't have yet. Keep the list, and drop the dates until you have shipped something yourself.

There are exceptions. An open security hole, a failing backup or an expiring certificate doesn't wait for week 5. Fix it with the outgoing team in the room.

## Ship something small, alongside them

A new team owns a product when it has released it, so plan a release with both teams present.

Pick a change so small that it is almost embarrassing, and put it through the full process. The new team does the work. The outgoing team watches and speaks only when something is about to go wrong. Every time they have to speak, write down why, because that is a step your notes missed. For the next release, they say nothing. After that, they are not in the room.

On some products this fits inside the first month. On the attractions product, shadowing and then owning was the work of the second. Don't force the date. A first release that happens because day 30 arrived is a poor reason to find out what you missed.

## How to tell that the month worked

Progress in the first month is invisible in a demo, so agree in advance what you will show. I would report on five questions, each with a yes or a no:

- Can someone on the new team build and release the product from a clean machine, using only the notes?
- Can we say where the money is calculated, and is it covered by a check?
- Do we hold every account, key and certificate in our own name?
- Is there a written list of what only one person knows, and is it getting shorter?
- Do we know what we are leaving alone, and why?

Five yeses at day 30 is a good month, even with no features shipped. A few noes is normal, and a no you know about can be planned for. The worrying answer is "we think so".

## If you have less time, or no outgoing team

Sometimes the vendor has gone, or goes quiet once the final invoice is paid. The order stays the same, but the sources change. The commit history, old tickets, support emails and the customers themselves replace the conversations. Expect it to take longer, and expect to be wrong more often. Be stricter about checks on the money paths, since nobody is left to tell you what correct looked like.

If the person who holds that knowledge is still in the building but about to go, [what to capture before your lead developer leaves](/writing/lead-developer-leaving-knowledge-transfer/) covers the same ground from the outgoing side.

When a team leaves, the code is rarely the problem. The knowledge is, and it has a leaving date. The first 30 days are for moving as much of it as you can while someone can still answer.

The [attractions takeover](/case-studies/attractions-venue-takeover/) is written up as a case study. If you are about to inherit a codebase, our [codebase takeover](/services/codebase-takeover/) starts with a plan you can hand to your own team or another vendor: the risks, the key-person gaps and the first 90 days. The [free 2-page read](/free-read/) is a sensible step before paying for either.
