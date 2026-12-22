---
slug: vibe-coding-cleanup-checklist
draft: false
title: "Vibe-coded cleanup: count lines, pin behaviour"
description: "Paying by lines removed rewards deleting the wrong code. The behaviour checklist I write before any AI-built codebase gets smaller."
published_date: 2026-12-21
related_case: leisure-membership-modernisation
related_offer: codebase-cleanup
---

If you pay someone to delete code, they will find code to delete. Whether it was the right code is a separate question, and the invoice doesn't ask it.

That is the case against a service I sell, so it deserves a proper answer. My codebase cleanup is priced in proportion to the reduction I deliver. A clear criticism of that model is Konstantin Klyagin's piece in SD Times, [Vibe code cleanup is measuring the wrong thing](https://sdtimes.com/vibe-coding/vibe-code-cleanup-is-measuring-the-wrong-thing/). He founded a software company that sells cleanup work too, so he has a side in this, as I do. His point still stands: counting deletions "assumes the dangerous code was the code you deleted, and that the code you kept is safe".

I agree with that sentence. I still think the count is worth having, as long as something else decides whether a line was allowed to go. This is how I would set that up, whoever does the work.

## What a line count can and cannot tell you

A line count tells you how much there is to read. That matters in a codebase written mostly with AI assistants, because code can now arrive faster than a team can read it. Less code means less to review, less to search and less for the next assistant to copy from. The number is also cheap to check: run an open-source counter before and after, ignore blank lines and comments, and both sides can repeat it.

It tells you nothing about the code that stayed. A codebase can halve in size and still have a billing route that anyone can open. It can lose its duplicates and keep the wrong copy. It can also lose the one odd-looking branch that a paying customer relies on, and the count will record that as progress.

So the count answers "how much?". You need a second instrument for "is it still the same product?", and it has to exist before the first deletion. Written afterwards, it will describe whatever you ended up with.

## The rule I took from a legacy product

I have done this kind of cleanup, but its write-up with figures is not published yet, so I won't quote numbers from it here. The rule in this section comes from older code.

I spent just over 4 years on a membership and booking platform for UK leisure operators, about 650k lines. For part of that time I owned the business layer, the code that every screen and integration depended on. Before anyone tried to change it, it was made testable. Later I led a team of 7 to 8 people building the next version, and the business layer got automated tests before the new front end was allowed to depend on it. The rules themselves were kept and exposed through an API. The [case study](/case-studies/leisure-membership-modernisation/) has the rest.

AI-built code is younger, and its oddities have different causes. The order of work is the same: pin what the product does, then change how it does it.

## The behaviour checklist, item by item

The checklist is a short document, agreed with the people who know the product, where each line can pass or fail. These are the seven things I would put in it.

**1. The journeys that matter.** List 5 to 10 things a user does that earn money or touch customer data: sign up, pay, invite a colleague, export a report, cancel. Write each as a starting point, an action and an expected result. If nobody can list them, stop there. You cannot protect behaviour that nobody can describe.

**2. The money and the dates.** Payments, refunds, invoices, balances, trial periods, renewals. These need automated checks, including the dull cases: a refund on a partly used month, a renewal on the 31st, a currency with no decimal places. A silent change here reaches the customer before it reaches you.

**3. Who may see and do what.** For each journey, add the opposite: a signed-out visitor, a user from another account, a user with a lower role. Try the URL and the API call directly, because hiding a button is not a permission check. This section is the one a line count can never cover.

**4. Today's outputs.** Save what the key reports, exports and API responses return now, for fixed test inputs. After each change, compare. Michael Feathers calls this [characterisation testing](https://michaelfeathers.silvrback.com/characterization-testing): recording what a system does, whether or not it is what somebody intended. You will find outputs that look wrong. Write them down and leave them alone. A bug fix is a separate decision, and it should never hide inside a cleanup.

**5. Proof that code is unused.** "No callers found" is a start. Routes can be called from emails, scheduled jobs, webhooks and a customer's own script. Search the code, then have someone with access to the production logs check whether the path has been hit, over a window long enough to include a month-end. Some code runs 12 times a year and matters every time.

**6. What must not change.** Public API shapes, export formats, links already sent to customers, event names that analytics depends on. Nobody thinks of these as features until one breaks.

**7. The stop rule.** Decide in advance what happens when a check fails. A workable one: if the cause is not clear within an hour, revert. Fixing forward in code you are still learning is how one problem becomes three.

Note what is missing: style, naming and folder structure. They can improve along the way, but no customer will notice if they don't.

## Then delete, in order of risk

With the checklist passing on the untouched code, the order is fairly mechanical.

- **Unreachable code goes first.** Dead routes, unused helpers, dependencies nothing imports, features that were never switched on. It carries the least risk and clears the view for everything after it.
- **Duplicates go second.** The same rule written in three places by three prompts is rarely the same rule three times. Compare the copies before merging them. Where they differ, the difference is a product question, and someone has to answer it. Keep the copy the checks cover, point the callers at it, then delete the others.
- **Needless layers go last.** Wrappers around wrappers, configuration for options nobody set. This is the most satisfying part and the easiest to get wrong, so it waits until the checks have earned some trust.

Make each change small enough to review in one sitting and to revert on its own. A single pull request that removes 20,000 lines is impossible to review, and a reviewer who approves it is guessing.

## How to write the deal so the incentive works

If I were buying a cleanup priced on reduction, these are the points I would raise before signing.

- **A line counts only if the checklist passes.** Lines removed while a check is failing are worth nothing until it is green again.
- **The checklist comes first, and you sign it off.** If a supplier writes it alone after the work, it is marketing.
- **The counting method is named.** Non-blank, non-comment lines, the same open-source tool before and after, with generated files and vendored libraries excluded from both counts. Otherwise the cheapest reduction is to delete the comments.
- **Tests are counted apart.** A good cleanup often adds test code. If that eats into the reduction, you are paying people to avoid writing tests.
- **The target is agreed after somebody has read the code.** A percentage quoted before that is a guess.
- **Your team reviews every change.** The engineers who keep the code should see it shrink.

Some problems will still fall outside the deal. If the checklist turns up a missing permission check or a credential in the repository history, that is a security fix. It should be raised the day it is found, whatever it does to the line count.

## What the checklist costs you

It costs the early progress. The first part of the work produces checks and no visible reduction, which is uncomfortable when you have agreed to pay for a smaller number. It is also the easiest part to skip, and nothing looks wrong on the day you skip it.

The other cost is honesty. A checklist shows you which parts of the product nobody understands. In some cases it will show that the code is too tangled to shrink safely in the time available, or that a small rewrite of one area makes more sense. It is better to learn that before the deleting starts.

## Keep it from growing back

Klyagin also warns about the treadmill: pay to trim the code, let the assistants add more, pay to trim it again. He is right that deletion alone doesn't fix this. Three things help, and all of them belong in the repository.

- The checklist runs in CI on every pull request, so behaviour stays pinned after the cleanup ends.
- Lint rules catch the patterns that caused the growth, such as a second function doing the first one's job.
- Agent instruction files tell the assistants which components already exist and where new code belongs, so their output fits the codebase instead of drifting from it.

The bar for AI-written code is then the same as for any other: review, tests, a security check and a licence check before it merges.

## The short version

Use the line count to measure how much went. Use the checklist to decide whether it was allowed to go. If you only have the patience for one of them, take the checklist: a large codebase that does what you expect is a better place to be than a small one that surprises you.

This is how my one-week [codebase cleanup](/services/codebase-cleanup/) is set up: the checklist is written with you first, and you pay in proportion to the agreed reduction. If you would like an opinion before that, the [free codebase read](/free-read/) is 2 written pages, and it will say so if a cleanup is the wrong answer.
