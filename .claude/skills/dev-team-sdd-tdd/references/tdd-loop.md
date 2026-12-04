# TDD Loop

The test stack, how the developer works per tier, its ground rules, and what a trustworthy report contains.

## The stack

| Command | Runs | Notes |
|---|---|---|
| `npm test` | `vitest run` | `vitest.config.ts` uses Astro's `getViteConfig`, so tests resolve modules like the site (Vite env, extensionless imports, TSX, `.astro`) |
| `npm run test:e2e` | `astro build && playwright test` | Always on a fresh build; `playwright.config.ts` serves `npm run preview` on port 4329 and drives the local Google Chrome (`channel: 'chrome'`, no browser download) |
| `npx tsc --noEmit -p tsconfig.json` | type check | Covers configs and tests; `tests/astro-modules.d.ts` types `.astro` imports |
| `npm run build`, `npm run build:ds` | build gates | Page count in the log |

Conventions:

- `tests/unit/<module>.test.ts` runs in **Node**: pure logic, gateways (stub `fetch` with `vi.stubGlobal`, control time with `vi.useFakeTimers` and `advanceTimersByTimeAsync`), dictionaries and content JSON, and `.astro` components through the Astro Container API (`experimental_AstroContainer` from `astro/container`, `renderToString(Component, { props })`). Container tests must stay in Node: under jsdom esbuild aborts with a `TextEncoder` invariant error.
- `tests/unit/<island>.test.tsx` runs in **jsdom** with Testing Library: render the island, set `document.documentElement.lang` for the locale, query by visible text or role, act with `fireEvent`. jsdom prints "Not implemented: Window's scrollTo()" for the motion library; it is noise, not a failure.
- `tests/e2e/<slice>.spec.ts` for a slice's built-page behaviour; `tests/e2e/landing.spec.ts` is the site-wide suite (shared wiring). Each test runs in the three projects (mobile 375, tablet 768, desktop 1440); loop over `/` and `/en/` inside the spec. Block the production API and Clarity with `context.route` and pre-set the cookie choice, as the site-wide suite does. Use `test.use({ javaScriptEnabled: false })`, `reducedMotion`, `forcedColors` or `page.emulateMedia({ media: 'print' })` for the QA-checklist variants.
- Fixtures under `tests/fixtures/<slice>/`. Assert against the dictionary or fixtures, not against literals copied from the implementation.
- Do not assert timing-dependent metrics (layout shift, LCP time) in the suite: they vary with machine load and island hydration timing. They belong to the browser pass.

## The RED → GREEN block loop

The developer follows the test plan's block order (a block is a small group of related ACs). For `unit`, `island` and `e2e` ACs:

1. **Write the test** for the next AC, asserting the effect where it is observable: the module's real output, the rendered island, or the built page per locale.
2. **Run it and see it fail for the right reason**: an assertion naming the missing behaviour, or an import of a module that does not exist yet; never a typo, a wrong path, a stale `dist/` or a server that did not start. Capture the failure text. For e2e, `npm run test:e2e` rebuilds, so the RED run is against the unchanged site.
3. **Write the minimal code** to pass.
4. **Run it and see it pass**, then run the whole suite (`npm test`; `npm run test:e2e` at the end of a block that touched pages) for regressions.
5. Next AC.

`type` and `build` gates are green at the end of every block. `browser` ACs have no RED: implement to the spec and Figma, and list them as awaiting the browser pass.

**Characterization tests** (pinning behaviour that already exists before changing it) cannot fail first against the real code. Show they can fail by running them once against a mutated copy of the module in a throwaway folder under `tests/` (rewrite the test's import to the copy), then delete the folder. Never mutate shared source files: other people and agents may be editing the same working tree.

## Ground rules for the developer

- **RED first, observed in the real runner.** A test that passes on its first run proved nothing; say so and fix the test.
- **Assert the effect, not the intent.** A key in `src/i18n/ui.ts` proves nothing if `/en/` does not render it. Raw HTML can mislead: an island serializes its props into the page, so text in the HTML is not text on the screen. Assert rendered text with a locator.
- **Both locales in the same block.** Parity is part of every AC.
- **Failures stay loud.** A failed or empty build-time fetch fails the build (WEB-23, WEB-26); no silent fallback.
- **Never fabricate data.** No placeholder prices, invented copy, fake store links, unshipped app screens, or a stub left in production code.
- **Distinct error states stay distinct.** Network failure, invalid email and already-registered are different states with different copy; follow the codes the backend actually returns.
- **Never call production from a test.** Unit tests stub `fetch`; e2e tests block `api.statch.io` and Clarity.
- **No green by annotation.** No `test.fail`, `test.skip`, `.only`, `it.todo` or narrowed `include` to make new work pass. `test.fail` is reserved for recorded known defects outside the slice, each with its reason and verified once without the annotation.
- **Report actual output and partial work honestly.**

## Environment facts (do not re-diagnose)

- Node 22.12+ (Vitest 5); jsdom 31 needs 22.22.2+. This machine runs Node 26.
- A fresh worktree has no `node_modules`: run `npm ci` (lockfile only, adds nothing).
- Port 4329 must be free for `npm run test:e2e`; a leftover preview server makes Playwright refuse to start.
- The build prints a Node `DEP0205` deprecation warning from a dependency; not this repo's code.

## What a trustworthy developer report contains

- Per block and AC: the test name, the RED failure text, and the GREEN output (`Tests  13 passed (13)`, `42 passed`), from runs after a fresh build.
- `browser` ACs listed as awaiting the browser pass; ACs not done and why.
- Deviations from the spec; fixture defects found and how they were resolved.
- The shared-wiring changes the orchestrator must merge, exact per file and locale.
- Whether `npm run build` (and `npm run build:ds` when relevant) succeeds with its page count, and the final Vitest and Playwright totals.
