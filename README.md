# Smart Campus Room Availability Checker

Fictional room catalog (4 rooms) with filtering by capacity and equipment, an availability check
that uses the selected room's own bookings, and an optional "Explain availability" text.
Fixed current time: 2026-10-28 10:00. No backend, login, payments, live APIs or database.

## Setup
    npm install

## Run
    npm run dev

## Test and build
    npm test
    npm run build

Expected: 12 test files, 98 tests passed and a successful build (counts change when tests are added).
Date-parsing measurement (optional): `node count-dates.mjs`

## Structure
config.js, time.js, rooms.js, filtering.js, availability.js (all rules), reasonCode.js, explain.js,
explainUi.js, ui.js, main.js, index.html, style.css. Tests: *.test.js.
See AGENTS.md for responsibilities, acceptance criteria (AC1-AC6, F1-F5, E1), safe and forbidden actions.

## Versions
- Initial version (Practice #09 result): one room A-101, 14 tests.
- Final version: 4 rooms, filters, refactored modules, Explain feature.
- Risk review (Practice #10 / Assignment #05): deep-frozen catalog, stale explanation fix,
  single rule function, no external meta tags, CI workflow.

## CI
.github/workflows/test.yml runs `npm ci`, `npm test`, `npm run build` on every push.
