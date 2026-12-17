---
slug: lead-developer-leaving-knowledge-transfer
draft: false
title: "Your lead developer is leaving: what to capture"
description: "Notice periods end before the knowledge is written down. What to capture first, and how to test that someone else can release."
published_date: 2027-01-07
related_case: legal-software-handover
related_offer: codebase-takeover
---

Your lead developer has resigned, and the last day is in the calendar. Subtract the holiday they are owed, the work they have promised to finish and the farewell lunch. What remains is smaller than the notice period, and it has to cover years of decisions that nobody wrote down.

You won't capture all of it. The useful question is what to capture first.

In December 2022 I took over development of a legal product for law firms, about 600k lines, from the team before me. Software like that calculates court deadlines. A wrong date means a missed deadline, and a missed deadline is a real problem for a real client. So in the first two weeks those rules came first: where they lived, how they were tested and who had changed them last.

I have been the incoming person several times. What follows is what I would want from the other side of the handover, in the order I would want it.

## First, rank the knowledge by what it costs to lose

Most handovers start with a tour of the codebase. It feels thorough, and it spends your scarcest hours on the part that will still be there next month. The code isn't leaving.

Sort what the person knows into three groups:

- **Lost for good when they go.** Why a rule exists, what was promised to a customer, what was tried and abandoned.
- **Recoverable, but slow or painful.** Release steps, environment set-up, the quirks of an integration.
- **Already written down somewhere.** How the framework works, what a function does, anything a competent engineer can read.

Spend the notice period on the first two groups, in that order, with one exception. If losing something would stop you from shipping or lock you out, it goes to the top. That is why access comes first.

## Day 1: get the keys out of one person's name

This takes an hour to start and can take weeks to finish, because other companies are involved.

- Repositories, build pipeline, hosting, databases and DNS
- Domain names, certificates, signing keys and app store accounts
- Payment, email and other third-party services, including who receives the renewal notice
- Scheduled jobs or scripts that run under a personal account or on a personal laptop
- Passwords and tokens that only they hold

Move ownership while they are still employed and willing to click the confirmation email. Then rotate the secrets after they leave. That is ordinary hygiene, and it protects them as well as you.

## Week 1: the rules where a mistake is expensive

Every business product has a few rules that cost real money when they are wrong. Prices, commission, interest, tax, stock, entitlements, deadlines. Ask your lead developer to name theirs. A useful way in is: "Which part of the code do you not let other people change without you?"

For each rule, capture four things:

- where it lives, including the second and third copies
- how you would know if it broke
- who changed it last, and why
- one worked example, with real-looking inputs and the correct answer

The worked example matters most. Prose can be misread. An example can be turned into a test, and once it is a test it no longer depends on anyone's memory. On the legal product, the deadline rules were pinned by checks and otherwise left alone. If your notice period buys you nothing else, let it buy checks around the three or four rules that would hurt most.

A quick self-test for the CTO: pick one invoice from last month and ask who, apart from the person leaving, can explain how its total was calculated. If the answer is nobody, you have found your first session.

## Week 2: the release, done by somebody else

Don't ask the leaver to document the release process. Ask them to watch while another person does it.

When people write down a routine they know well, they leave out the steps they no longer notice. The new person hits every one of those steps within the hour. So reverse the roles:

- The person taking over drives. They use whatever notes exist.
- The lead developer sits beside them, or on a call, and stays silent until asked.
- Each question gets written into the notes before anyone moves on.
- Afterwards, the notes go into the repository next to the code.

Then repeat it from a clean machine, with a small real change, and with the leaver out of the room but reachable. If that release goes out, you have transferred something. If it doesn't, you have found the gap while the one person who can fill it is still on the payroll.

I judge any handover by the same standard. It is complete when the people staying have done a real task unaided, and not when the document is finished.

Do the same with the two jobs you hope never to need: rolling back a bad release and restoring a backup. Both are poor things to attempt for the first time during an outage.

## Week 3: the reasons, the exceptions and the people

By this point the product can be released and its costly rules have checks. Now use the remaining time on the knowledge that exists only in conversation. Short sessions on one subject work better than a long one on everything. Good prompts are specific:

- What was the last thing that woke you up, and what did you do about it?
- Which customer has something nobody else has, and why?
- What looks wrong in the code but is right?
- What looks right but worries you?
- What did we try that didn't work?
- Who do you call at each supplier, and what do they need to hear?
- If you were staying, what would you fix next, and what would you never touch?

Record the sessions if the person agrees. A recording is a backup, though, and nobody will search through nine hours of video during an incident. Have someone write half a page after each one: the rule, the reason and a link to the code.

The people matter as much as the notes. The Software Sustainability Institute's guide to this exact situation, [Help! My developer is running away](https://www.software.ac.uk/guide/help-my-developer-running-away), advises starting the handover as early as possible and making sure contacts are introduced to the developers who remain. A supplier who knows your name answers faster than one who is looking for your predecessor.

## What not to spend the time on

**A grand architecture document.** It takes the leaver a week, describes the system as they wish it were, and starts to go stale at the next release. One page showing the main parts and what talks to what is enough.

**One last big feature.** It is natural to want it finished. But anything merged in the final fortnight becomes code that only the departed person understood. Ask them to finish small, hand over half-done work with a note, and leave the big feature unstarted.

**Cleaning up the code.** The same problem applies. Late refactoring changes the parts you have just documented.

**Explaining what the code does.** A good engineer, with or without an AI assistant, can work that out later. Neither can work out that a strange condition exists because of a phone call with a customer in 2016. Save the time for that.

## Treat the leaver as a colleague, not a source

A handover depends on goodwill. Someone who feels interrogated will answer the question asked and stop there. Someone who feels respected will tell you about the thing you didn't know to ask.

So clear their calendar properly. If they are still taking support tickets and finishing features, the handover will lose every time, because it is the only task on the list with no customer waiting. Tell them what you will do with what they write. Ask what they are proud of. If you would like to call them after they go, agree it openly, with a limit and a fee, instead of hoping.

## If the last day has already passed

Start with access, because a lost account gets harder to recover every month. Next, try to build and release without changing anything, and write down what you had to discover. Then put checks around the expensive rules, using past invoices, letters or reports as the correct answers. The history of the repository will tell you who else has touched each area, and one of them may still work for you.

Hold off on new features in the parts nobody understands until those checks exist. This is slower than a good handover. It is faster than finding out from a customer.

## The question to ask before anyone resigns

All of this is easier without a leaving date. Once a quarter, ask someone other than your lead developer to make the release, start to finish, from the notes. Do it while the lead developer is on holiday if you want an honest result. You will learn who your key people are, what they hold, and how much of it you could live without.

If you are the one inheriting the product, [the first 30 days of a takeover](/writing/software-project-takeover-first-30-days/) sets out the order I follow once the handover begins.

The [legal-software takeover](/case-studies/legal-software-handover/) shows what this looks like from the incoming side. If nobody in your team can take over the product, or you want an outside view of what is at risk, our [codebase takeover](/services/codebase-takeover/) begins with a plan that lists the key-person gaps and how to get them written down before the person leaves. If time is short, begin with the [free 2-page read](/free-read/).
