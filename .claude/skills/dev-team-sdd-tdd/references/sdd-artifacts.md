# SDD Artifacts

The artifact set, the identifier conventions, where specs live for this site, and how to write acceptance criteria and fixtures that are oracles rather than placeholders.

## House style

### The landing spec (binding, in the app repo)

`docs/features/landing/LANDING-STRUCTURE.md` in the app repo is the product, copy and design spec. Cite its identifiers verbatim and never renumber them:

- `§n` sections (page order; §0.2 claim gate, §0.3 conventions, §20 web build, §21 decisions, §22 persona log, §23 EN copy deck);
- `WEB-n` web-build rows (behaviour, `data-motion` value, priority) and the §20 QA checklist;
- `D-n` and `O-n` owner decisions, `R5-n` review findings, `COUNSEL-n` legal placeholders;
- copy-deck row ids (`3.4` = §3, row 4) and claim-gate flags (`CHECKBOX`, `EXPORT`, `ANALYTICS_IOS`, `ORDER_PDF`).

A slice spec extends the landing spec; where the two conflict, the conflict goes into `## Issues`, not silently into the slice.

### SDD packages for web-build slices (this repo)

This repo has no spec directory. Unless the Phase 1 checkpoint decides otherwise, a slice's package lives in `docs/sdd/<C-id>-<slug>/` here, with its tests under `tests/unit/` and `tests/e2e/<slice>.spec.ts` and fixtures under `tests/fixtures/<slice>/` (see `references/tdd-loop.md`). Each file opens with the precedence line `**Status: BINDING for <C-id>.** Implements LANDING-STRUCTURE.md <§/WEB/O ids>; where this contradicts an earlier file of this package, this wins.` Keep the conventions minimal and consistent.

## The canonical artifact set

| File | Owner | Contents |
|---|---|---|
| `00-ground-truth.md` | analyst / spec author | What is and isn't true now: the current components and strings per locale, what is placeholder or faked, which claims the app code proves (`ref:file:line`) and which it does not. Contradicts optimistic docs where needed. |
| `01-requirements.md` | BA | `US-n` stories; a `BR-n` table, each rule with its source (`§n`, `WEB-n`, `O-n`, or `file:line`); `AC-n` Given/When/Then with breakpoint and locale explicit, back-referencing BRs, with a stated count; non-goals; `OQ-n` open questions. |
| `02-ux.md` | UX | Sections with UI: per-breakpoint state tables (mobile, `md` 768, `lg` 1024, 1440 design width); interaction map (trigger → element → visible result, keyboard equivalent); every string in uk and en with its source row; DS components and `theme.css` tokens by name; Figma node per breakpoint; motion by `data-motion` value and WEB row; images (format, width/height, loading). |
| `02-architecture.md` | architect | `## 0. What already exists`; static HTML vs island (and its `client:*` directive) with the JS-budget cost; where strings and data live; build-time data sources and their failure behavior; a file-by-file plan naming the shared-wiring changes for the orchestrator; `## Issues`. |
| `03-test-plan.md` | QA | Every `AC-n` → tier (`unit`, `island`, `e2e`, `type`, `build`, `browser`) → test or observation → file, in RED-first block order; the RED canary per tricky rule. |
| `05-qa.md` | QA | Per-AC verdict with real evidence (command output, `dist/` facts, browser audit path) and the boundary of what was proven. |
| fixtures | QA | Oracles as files (below). |

## Identifier conventions

- `US-n` story, `BR-n` business rule, `AC-n` acceptance criterion, `OQ-n` open question, `D-n` doc impact inside a package (distinct from the landing spec's owner decisions: write those as `LANDING D-n`).
- Revision rounds namespace their ids (`AC-R2-n`) and open with a ruling file that says where it overrides.
- **State counts explicitly**: "Count: 18 acceptance criteria (AC-1 … AC-18)".

## Writing acceptance criteria that are testable

Given/When/Then, naming the BRs, written so a test or an observation asserts the *effect*:

- Name the locale and width: "Given `/en/` at 375 px wide…". A criterion without them is ambiguous for this site.
- Test at the edges: 320 px reflow, the exact breakpoint (1023 vs 1024 for WEB-27), the longer of the two locales' strings, JS disabled, reduced motion, an empty or failed build-time fetch (which must fail the build, WEB-23 / WEB-26).
- Make absence expressible: "no price is rendered" differs from "price renders as 0 ₴".
- A criterion the unchanged site already satisfies proves nothing. Construct the case where the old and new behaviour differ.

## Fixtures as oracles, not placeholders

Where correctness has a computable oracle, the fixtures are hand-computed now and written to disk as data:

- **Typography pass** (§0.3, §20): input string → expected string with every U+00A0 placed by the rules. Invariant: removing all whitespace from input and expected gives the same string (the pass changes whitespace only).
- **Money and percents** (WEB-22): `{ amount, currency, lang }` → expected string («2 868 ₴», «66,99 $» on the uk page, «−20 %» with U+2212).
- **Copy tables**: key → uk / en strings exactly as the copy deck rows give them, with the row id.
- **Build-time data**: sample payloads mirroring the real endpoint's shape, including the empty and error cases.

Run a script that asserts the invariants across every fixture before handing off. A fixture with a wrong expected value is a test that defends a bug: when a correct-looking implementation fails, re-derive the oracle from the spec before touching the code (`references/verification-lessons.md` Trap 4).

## Verifying the spec before implementation

The orchestrator confirms the artifacts exist, the fixtures parse and hold their invariants, the new tests fail now for the stated reason (`npm test`, `npm run test:e2e`), and the `## Issues` items are surfaced. Do not start implementation on an unverified spec.
