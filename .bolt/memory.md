# Project memory

## Product intent & audience

- Room availability checker app (likely a practice/learning exercise — "Practice #09").
- Final version supports 4 rooms (including A-101), filters, and an "Explain availability" feature.
- Pure client-side: no network calls, API keys, or localStorage detected.

## Brand personality & voice

- Technical/educational tone; README frames progression from initial to final version.

## Visual design & UX direction

- BEM naming convention in CSS (`.btn`, `.btn--secondary`, `.explanation`, `.explanation__label`, `.explanation__text`).
- "Explain availability" is a secondary button (`#explain-btn`), initially hidden, that reveals an explanation container (`#explanation`).
- Entry point: `index.html` + `style.css`.

## Decisions, constraints & rationale

- Modular architecture: README mentions "refactored modules."
- Testing: `npm test`; uses jsdom for UI integration tests.
- No external data APIs or persistent storage by design (no fetch/XHR/api_key/apikey/localStorage in project code).
- README docs are stale: states "6 test files, 48 tests" but actual suite is 9 test files, 88 passing tests after Explain availability feature.

## Open questions & assumptions

- README test counts need updating to match current suite (9 files, 88 tests).
- Whether the "Explain availability" explanation content is static or dynamically generated is not yet confirmed.