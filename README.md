# Task Tracker - "Add task" feature (Software Engineering Assignment #06)

Code-based implementation of one feature: add a task with validation and automatic status.

## Files
- `tracker-core.js` - validation + status logic (pure functions, no DOM)
- `index.html` - user-facing form and list (output only)
- `tests.js` - 10-case common test suite (same cases repeated in the low-code version)
- `regression-tests.js` - tests added after the agentic code review
- `review-repro.js` - reproduces the 7 candidate review findings
- `REVIEW_LOG.md` - agentic review log

## Run
- App: open `index.html` in any browser. No build step, no dependencies, no network, no stored data.
- Tests: `node tests.js` and `node regression-tests.js` (Node 14+). Exit code 0 = all passed.

## Feature contract
Input: title (3-60 chars after trim), due date (real date, not in the past), priority (Low/Medium/High).
Output: task with status Overdue / Due today / Due soon (1-2 days) / On track (3+ days), or field-level error messages.
Rule: titles are unique, case-insensitive, whitespace-normalized.

All data is fictional. No secrets, no real personal data.
