# Agentic code review log - tracker-core.js

Reviewer: Claude (read-only review; fixes applied afterwards and re-tested). Reproduce: `node review-repro.js`.
Scope: correctness, security, maintainability, testing, failure handling.

| # | Candidate finding | Class | Evidence | Action |
|---|---|---|---|---|
| F1 | Title of 3 zero-width spaces passes validation (blank-looking task) | Confirmed | review-repro.js F1: ACCEPTED before, REJECTED after; R1 | Fixed (cleanTitle strips invisible chars) |
| F2 | Duplicate check bypassed by Unicode normalization (composed vs decomposed accent) | Confirmed | review-repro.js F2: ACCEPTED before, REJECTED after; R2 | Fixed (NFC normalization) |
| F3 | Status stored at creation goes stale as days pass (Due soon -> Overdue never updates) | Confirmed | review-repro.js F3: stored "Due soon", real "Overdue" on 2026-12-05 | Not fixed: remaining limitation (compute status on render) |
| F4 | Invalid `today` argument silently accepts past dates (null date arithmetic) | Confirmed | review-repro.js F4: ACCEPTED before, exception after; R3 | Fixed (daysBetween throws on invalid date) |
| F5 | XSS via task title | Unsupported | Core accepts HTML text by design, but index.html renders only with textContent; grep found no innerHTML/eval/document.write | No change; keep textContent rule |
| F6 | Non-string title coerced to "[object Object]" | Confirmed (low) | review-repro.js F6; R4 | Fixed (typeof check) |
| F7 | Very large title causes slow validation (DoS) | Plausible/unverified | 10 MB title rejected in about 0.9 s; client-only app, no server impact | Not fixed: optional early length cap |

Result: 7 candidates, 5 confirmed (4 fixed), 1 unsupported, 1 plausible. Tests after fixes: tests.js 10/10, regression-tests.js 5/5.
