# INH-1 QA test plan and evidence

Scripts (run with the server on 127.0.0.1:4400): shots.mjs, match.mjs, tail.mjs, behave.mjs, behave2.mjs, behave3.mjs, axe.mjs.
Lighthouse 12+ run from a scratch install (not added to the project), Chromium from Playwright.

Plan: screenshot match (4 pages, 1440 light); 390 px overflow light/dark; phone menu; Lighthouse and axe; JS budget;
no-JS; reduced motion and focus; theme, currency, timezone; free-read JS and no-JS flows; endpoint; hard-rule greps; links; git.
Verdict: FAIL (see report): Lighthouse accessibility 98 on /free-read/ and /free-read/thanks/ (heading-order).
