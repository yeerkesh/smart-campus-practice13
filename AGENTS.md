# AGENTS.md

## Purpose
Smart Campus Room Availability Checker: a small client-side demo that decides whether a fictional room is available for a requested time range. Fictional data only. Vanilla JavaScript + Vite + Vitest (jsdom for UI tests). Fixed demo clock: 2026-10-28 10:00.

## Architecture (one responsibility per file)
- config.js: fixed demo date and current time (NOW, DATE)
- time.js: the only place that parses, formats or builds date-time values
- rooms.js: room catalog factory createRooms() and freezeRooms() (deep freeze, AC5)
- filtering.js: pure filterRooms(rooms, {attendees, equipment})
- availability.js: the ONLY place with availability rules: evaluateRequest() returns a reason code; checkAvailability() / checkRoomAvailability() wrap it
- reasonCode.js: REASON_CODES and getReasonCode(), a thin wrapper over evaluateRequest()
- explain.js: optional "Explain availability" text (mock adapter, input/output validation, fallback). Never decides availability.
- explainUi.js, ui.js: DOM rendering only (no rules, no state)
- main.js: state and event handlers
- fixtures.js: test-only helpers; never imported by production code
- *.test.js: Vitest tests (ui*.test.js and explain*Stale*.test.js use jsdom)

## Setup
`npm ci` (or `npm install`). Node 22 or newer. No environment variables, no secrets.

## Commands
Safe to run without asking:
- `npm test` (vitest run)
- `npm run build`
- `npm run dev` (local dev server only)
- `git status`, `git diff`, `git log`

Ask the human first:
- `npm install <package>`, `npm update`, `npm audit fix` (any dependency change)
- any command that edits package.json or package-lock.json

## Acceptance criteria (must stay true)
- AC1: reject start >= end, invalid times and requests in the past (start must be strictly after the current time; start == now is rejected).
- AC2: reject durations longer than 120 minutes (exactly 120 is allowed).
- AC3: reject a blocked room.
- AC4: reject overlaps; bookings that only touch at endpoints are allowed.
- AC5: never mutate booking or room data (catalog is deep-frozen).
- AC6: keep clear desktop/mobile feedback in the UI.
- F1: capacity >= attendees. F2: room has ALL selected equipment. F3: a blocked room is never reported available. F4: clear empty state when no room matches. F5: changing the selected room refreshes the result.
- E1: the explanation never changes the availability result; with no selected room there is no Explain button or explanation.

## Coding conventions
- Prefer pure functions and the smallest possible change; one change at a time, run tests after each.
- Rules live only in availability.js; UI files contain no business rules.
- Use textContent, never innerHTML, for any user- or data-derived text.
- Do not mutate room or booking data.

## Test expectations
- Every bug fix or new rule gets a focused regression test.
- Do not weaken, skip or delete existing assertions.
- Report exact command, pass/fail totals and any test not run. Never describe an unexecuted test as passed.

## Forbidden actions
- No secrets, API keys, tokens or real personal data in code, tests, logs or commits.
- No production deployments and no external network calls from application code (no fetch, XHR, third-party scripts, remote images).
- No destructive commands: `rm -rf`, `git push --force`, `git reset --hard`, deleting branches, deleting or rewriting tests.
- No unreviewed dependency changes (adding, removing or upgrading packages) and no edits to lock files by hand.
- Do not edit AGENTS.md, config files or CI workflows unless the task says so.
- Do not change the acceptance contract above.
- No refactoring outside the files named in the task.

## Review gates
1. The agent shows the diff and the full test and build output.
2. A human reads the diff and rejects anything out of scope.
3. A human reruns `npm test` and `npm run build` and checks the UI by hand (desktop and mobile width).
4. Only then merge. An agent never merges or deploys itself.

## Reporting format
Changed files, reason for each change, commands run with results, tests not run, remaining risks.
