# Testability, TDD & Test Quality

## 1. This repo's test stack and tiers

From `dev-team-sdd-tdd/references/tdd-loop.md`:

- **`unit`**: Vitest in Node (`tests/unit/*.test.ts`, `npm test`): logic, gateways with stubbed `fetch` and fake timers, dictionaries, content, `.astro` components through the Astro Container API.
- **`island`**: Vitest in jsdom with Testing Library (`tests/unit/*.test.tsx`).
- **`e2e`**: Playwright on a fresh build (`npm run test:e2e`), mobile/tablet/desktop, `/` and `/en/`.
- **`type`** / **`build`**: `npx tsc --noEmit -p tsconfig.json`; `npm run build`, `npm run build:ds`.
- **`browser`**: observations by the browser pass; no executable oracle.

Review the tier choice itself: logic left to manual observation when a unit or island test could prove it is a finding; so is a test invented for a visual criterion, and so is a timing-dependent metric (layout shift, LCP time) asserted in the suite.

## 2. The three laws, as practised here

1. No production logic without a failing test first, where the tier allows one.
2. Write only enough of the test to fail, for the right reason (an assertion, or the import of a module that does not exist yet).
3. Write only enough code to pass it.

A test that would pass against the unchanged site proves nothing. Look for the RED failure text in the developer's report. Characterization tests of existing behaviour show they can fail by running against a mutated copy, never by mutating shared sources.

## 3. F.I.R.S.T.

| Principle | Here | Violation |
|---|---|---|
| Fast | Unit tests run in milliseconds; e2e runs once per block | A browser or server started inside a unit test |
| Independent | Each test sets its own locale, stubs and storage | Order dependence; tests sharing `localStorage` or a stubbed `fetch` without reset |
| Repeatable | Fake timers, fixed fixtures, blocked third parties | Real clock, real network, the production API, assertions on machine-load-dependent metrics |
| Self-validating | Assertions with clear failure messages | Console output to inspect by eye |
| Timely | Written before the code | A suite written afterwards to match current output |

## 4. Testability findings

- **Hidden configuration**: `import.meta.env` read at module load makes behaviour depend on the build mode (`src/services/api.ts` picks its URL that way); prefer injecting configuration.
- **Logic inside components or islands**: formatting, validation and retry logic embedded in `.tsx` or `.astro` can only be reached through rendering; extract it into a module with a unit test.
- **Hidden time and randomness**: `setTimeout` backoff, `Date`, `Math.random` without a seam.
- **Duplicated dictionaries** make parity untestable from one place.
- **Locale read after hydration** (`<html lang>` in an effect) means the server HTML is in the wrong language until hydration; only a no-JS e2e test can see it.

## 5. Test smells

- Asserting a dictionary entry, or raw HTML that contains serialized island props, instead of rendered text.
- Over-specified markup assertions (exact class strings, whitespace); assert the user-visible fact.
- Assertion roulette: many assertions without context in the failure.
- Sleepy tests: fixed waits instead of `findBy*`, `expect.poll` or Playwright's auto-waiting assertions.
- Mystery guests: fixtures or files the test does not name; a `dist/` not rebuilt for this run.
- Logic in tests that recomputes the expected value with the implementation's algorithm.
- Green by annotation: new `test.fail`, `test.skip`, `.only`, `it.todo`, or a narrowed `include`.

## 6. Edge cases to expect covered

Both locales; the longest string; 320 px and the exact breakpoints; JavaScript off; empty and failed build-time data; the network-error, invalid-email and already-registered signup states; NBSP and minus-sign typography; missing image dimensions.
