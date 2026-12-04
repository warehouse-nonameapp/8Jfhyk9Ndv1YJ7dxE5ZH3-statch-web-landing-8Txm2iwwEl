# Verification Lessons

The ways a subagent's "done" goes wrong on this site. The orchestrator independently verifies every green claim; these are the traps to check for.

## The core rule

A subagent's green is a claim, not a fact. Before reporting a category done, verify from a clean state yourself: `rm -rf dist test-results`, then `npm run build` (and `npm run build:ds` when the kit or tokens changed), `npx tsc --noEmit -p tsconfig.json`, `npm test` and `npm run test:e2e`. Read the build log, the test totals and the failure messages, not the subagent's summary.

## Trap 1: reported green, actually red

Tests pass in the developer's shell and fail in yours: they depended on an untracked fixture, a local `.env`, a preview server the developer had left running, or a different working directory.

Defense: run from the repo root in a clean shell with port 4329 free; Playwright's `reuseExistingServer: false` refuses to reuse a stray server, so a leftover one shows up as a start-up error instead of silently serving old output.

## Trap 2: stale or partial green

- `dist/` survives between runs; a check against it can pass on output from before the change. `npm run test:e2e` rebuilds first, but a manual `npx playwright test` does not.
- The dev server differs from the build (`import.meta.env.DEV` switches the signup endpoint; dev renders on demand). Never verify on `npm run dev`.
- A green run can cover fewer tests than planned: a `--grep`, a narrowed `include`, a `.only`, a file in the wrong folder that no project collects, or a `test.skip` / `test.fail` added on the way. Compare the totals with the test plan and grep the diff for those markers.

## Trap 3: the phantom environment defect

"The test runner is broken" usually is not. Real examples from this repo: an Astro Container test failing with esbuild's `TextEncoder` invariant because it ran under jsdom (the fix is to run it in Node: `.test.ts`, not `.test.tsx`); `tsc` failing on an `.astro` import because plain TypeScript does not know the module type (`tests/astro-modules.d.ts`); a missing `node_modules` in a fresh worktree; a port taken by an earlier preview.

Defense: read the failing file and the exact error, reproduce against the real file, and compare any "minimal repro" line by line. Fix real environment issues yourself, then brief the next agent with "do not re-diagnose this".

## Trap 4: the test that defends the bug, or proves nothing

- A test that compares a value with the same constant the implementation uses passes while the page shows something else. A fixture with a wrong expected string (a plain space where the typography pass puts U+00A0, a hyphen where the spec writes «−») makes a correct implementation fail.
- A test that cannot fail. Example from this repo: "the `/en/` HTML contains the English FAQ question" passed even though the page shows Ukrainian, because the island serializes all its props into the HTML. The rendered-text assertion with JavaScript off fails correctly.
- An expected-failure annotation hides why a test fails: `test.fail` passes on any failure, including a timeout or a broken selector.

Defense: assert rendered results against fixtures computed from the spec. See every new test fail for the stated reason before trusting its pass; for a `test.fail`, run it once without the annotation and read the message.

## Trap 5: every test green, section missing

Sections can be built and tested and still unreachable: imported in `src/pages/index.astro` but not `src/pages/en/index.astro`; a key added to uk only, so `useTranslations` silently falls back to Ukrainian on `/en/`; an island without a `client:*` directive; an anchor whose target id does not exist; a section hidden under the sticky header (WEB-19).

Defense: the e2e suite covers both locales by default; still open the pages in the browser at the target widths and use the section.

## Trap 6: timing-dependent results

Layout shift and LCP vary with machine load and hydration timing. A layout-shift assertion in this suite passed in one full run and failed in repeated runs (0.27–0.30 on mobile under parallel load, 0 when run alone). A flaky assertion trains everyone to ignore red.

Defense: keep timing-dependent metrics out of the automated suite; measure them in the browser pass, repeated, and report a reproducible shift as a finding with its source element.

## Trap 7: "already correct, no change needed" is the least trustworthy report

Verify a no-op claim in the built output, the tests and the browser before relaying it, and do that before telling the user it is done.

## Trap 8: claims checked against the wrong source

A section says what a plan doc or the app's Figma file says rather than what the app ships. Local branches of the app and backend lag their remotes.

Defense: fetch, then check the claim with `git show` / `git grep` on the ref that ships; cite `ref:file:line`. Where app and backend disagree, the claim covers only what both deliver.

## The centralization check

A rule applied in N places works until the N+1th forgets it: locale fallbacks in each island's own dictionary, NBSP handling typed by hand instead of one typography pass, a price typed into three components instead of one build-time source. When a fix names a general rule, grep for every place it applies and prefer one gate over N copies.

## What a QA verdict may and may not claim

- **May**: what was observed, where, and with what evidence (the command and its totals, the failing assertion, the `dist/` line, the browser audit with screenshots, the viewport and locale).
- **May not**: "works" on the strength of a clean build alone, or "verified on the live site" when it was a local preview. Name the boundary: local preview in Chrome; not GitHub Pages, not Safari or Firefox, not real store redirects.
