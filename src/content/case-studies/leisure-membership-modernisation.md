---
slug: leisure-membership-modernisation
title: "Rebuilt a 12-year-old leisure membership platform for the web, without stopping the old one"
offer_tag: Modernisation
related_offer: ai-integration
industry: Health and leisure software
region: United Kingdom
loc: "650k lines"
age_years: "12"
stack: [C#, .NET, ASP.NET Web API, JavaScript, SQL Server]
team_size: "Lead + 7 engineers"
duration: "4 years 4 months (Dec 2012 – Mar 2017)"
card_metric: { value: "300", label: "leisure operators on the platform" }
steps:
  - { when: "Years 1–2", title: "Learn the product from the inside", text: "Worked in the core product as a principal software developer: booking, membership and billing flows, and the database rules behind them." }
  - { when: "Year 3", title: "Own the business layer", text: "Took ownership of the business application layer, the code every screen and integration depends on. Made it testable before anyone tried to change it." }
  - { when: "Year 4", title: "Lead the next-generation build", text: "Led a team of 7–8 building the next version of the product on a JavaScript front end and an ASP.NET Web API, reusing the business rules instead of rewriting them." }
  - { when: "Throughout", title: "Keep the old product shipping", text: "The existing product kept its release schedule while the new one was built beside it. Customers moved across in groups, starting with the operators who had asked for web access." }
decisions:
  - { type: kept, title: "The business rules", text: "Years of membership and billing edge cases lived in the business layer. They were exposed through an API, not rewritten." }
  - { type: added, title: "Tests before change", text: "The business layer got automated tests before the new front end was allowed to depend on it." }
  - { type: deferred, title: "Back-office reporting screens", text: "Left on the old stack for the first release. They were used least and carried the most risk to move." }
metrics:
  - { value: "300", label: "operators running the product", note: "Customer count at the time, rounded down." }
  - { value: "7–8", label: "engineers led on the rebuild", note: "Team size during the next-generation build." }
  - { value: "50%", label: "of the business layer covered by automated tests", note: "Line coverage reported by the build server at the first release of the new version." }
takeaway: "Most legacy products don't need a rewrite to work with modern clients, and now AI agents. They need their business rules made safe to call. That is what our AI-integration work does: an agent layer on top of the rules you already trust."
seo_title: "Leisure membership software rebuilt for the web | Inherit"
seo_description: "A 12-year-old leisure membership platform rebuilt for the web while the old one kept shipping. 300 operators; business rules kept, not rewritten."
published_date: 2027-01-07
placeholders: ["title", "loc", "age_years", "card_metric.value", "steps[3].text", "decisions[2].title", "decisions[2].text", "metrics[0].value", "metrics[0].note", "metrics[2].value", "metrics[2].label", "metrics[2].note", "body"]
---

A UK supplier of membership and booking software to gyms, leisure centres and health clubs had a product that its customers ran their whole business on: memberships, class bookings, direct debits and front-desk sales. The product was old, desktop-first and deeply trusted. Customers wanted to use it from a browser, and the company wanted a product it could keep selling for another decade.

The risk was the usual one. A rewrite would throw away years of edge cases in billing and membership rules that no specification described. Standing still meant losing customers to newer, web-first competitors.

Our founder spent four years on this codebase, first as an engineer in the core product, then as the owner of its business application layer, then as lead of the next-generation build.
