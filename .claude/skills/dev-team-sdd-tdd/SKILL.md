---
name: dev-team-sdd-tdd
description: This skill should be used when the user asks to "run a dev team", "act as a development team", "analyze the requirements and build it", "use SDD and TDD", "spin up subagents per role", "orchestrate PM/BA/architect/QA/developer agents", "build this like a full team", "split the requirements into categories and implement them", or wants a substantial Statch landing change (the release landing, a group of sections, /help, pricing, an i18n overhaul) built through spec-driven then test-driven development with role-specialized, model-tiered subagents and independent orchestrator verification.
version: 0.1.0
model: opus
---

# Dev Team (SDD + TDD, role-specialized subagents)

Orchestrate a multi-phase build of the Statch landing the way a delivery team works: analyze the requirements, split them into independently ownable categories, and for each category produce **spec-driven** artifacts (SDD) and then a **test-driven** implementation (TDD), with one subagent per responsibility and model tiering (thinking roles on Opus, mechanical roles on Sonnet). The orchestrator (the main agent running this skill) never trusts a subagent's "done"; it verifies every green claim itself.

This skill covers the middle of a slice's lifecycle, from requirements analysis to browser verification. Scoping before Phase 1 and the launch steps after Phase 3.5 stay with the orchestrator and the owner (launch sequence and gates: `LANDING-STRUCTURE.md` §20–§21). Use it when the slice is already scoped.

## When to use

Use for substantial work that splits into several independently specifiable units: the release landing, a set of sections, a new route with build-time data, an i18n or design-system migration. Do **not** use it for a copy fix, one component or a style tweak; implement those directly.

## Project context

- **This repo.** Astro 5 static site with React 19 islands and Tailwind v4 (`@tailwindcss/vite`); uk (default, no prefix) and en (`/en/`) via Astro i18n routing; deployed to GitHub Pages (statch.io) by `.github/workflows/deploy.yml` on push to `main`. A React design-system kit lives in `src/components/ds/` with its own build (`npm run build:ds` → `dist-ds/`); its tokens in `src/styles/theme.css` are shared with the site. `CLAUDE.md`, `.design-sync/NOTES.md` and `.design-sync/conventions.md` apply in full and outrank this skill, except where Phase 0 lists known drift.
- **The landing spec** lives in the app repo (local clone `~/StudioProjects/WarehouseManagement`): `docs/features/landing/LANDING-STRUCTURE.md`. It holds the page map, the copy (uk; EN deck §23), the claim gate (§0.2), the conventions (§0.3), the web-build rows `WEB-n`, design tokens and QA checklist (§20), and the owner decisions `D-n` / `O-n` (§21). Agents read it and never edit it or switch branches in that clone; changes go into a slice's `## Issues` and the owner or orchestrator applies them in a worktree of the app repo.
- **Design.** The landing Figma file `30eMJtxBbLfPkvEjEuhfOf` is the UI source of truth (node ids per section are in `LANDING-STRUCTURE.md`; release section `1463:2986`). Load `figma:figma-design-to-code` before any `get_design_context` and `figma:figma-use` before any `use_figma`. Figma is read-only for every agent here.

## Landing rules every role applies

1. **Claims follow the shipped app.** Every user-facing claim (copy, FAQ, feature list, mockup, price) must be true in the code the app and backend actually ship, not in plan docs; `LANDING-STRUCTURE.md` §0.2 binds feature claims to flags. Verify read-only on a freshly fetched ref (`git show`, `git grep`; local refs lag). Phone mockups show shipped screens; the app's Figma file is a representation, not evidence. Where app and backend disagree, claim only what both deliver and report the gap to the owner.
2. **No personal names.** No operator's personal name in copy, footer, legal pages, alt text, specs or code. Where the law needs a trader identity, use the counsel placeholder «[Юридична форма й адреса — за висновком юриста]».
3. **Both locales, always.** Every string, route and content entry ships in uk and en. A section added to `src/pages/index.astro` is also added to `src/pages/en/index.astro`.
4. **Nothing invented or hardcoded.** Copy comes from the spec's copy decks, prices from the build-time source the spec names (D13, WEB-23), assets from Figma exports. A missing value is an open question.
5. **Owner rules carried over from the app repos** (not yet confirmed for this repo): no code comments except doc comments on public contracts (the DS kit's JSDoc is one, since `.design-sync` builds component docs from it); no interim bridges, shims or old and new paths side by side; every confirmed review finding is fixed, none deferred.

## The non-negotiables

Elaborated in `references/verification-lessons.md`; read it before trusting any "done".

1. **A subagent's green is a claim, not a fact.** Re-run the build and the whole test suite yourself from a clean state (`rm -rf dist test-results` first; never trust a `dist/` you did not just build) and read the real output, not the report.
2. **Model-tier deliberately.** Opus for requirements analysis, specs and test planning; Sonnet for implementation and browser driving. Tiers are pinned in each agent's frontmatter, so calls to dedicated agents omit `model:`; only the inline `Explore` and `general-purpose` calls set it.
3. **Checkpoint before spending big.** Pause after requirements analysis and after each category's spec; use AskUserQuestion for genuine forks. Prove the process on one category before fanning out.
4. **Artifacts are durable and match house style** (`references/sdd-artifacts.md`).
5. **RED first, observed in the real runner**, for every AC with an executable oracle; never fake a RED where none exists.

## Test stack and how TDD applies

Two runners, set up in this repo (details and conventions in `references/tdd-loop.md`):

- **`npm test`** runs Vitest 5 (`vitest.config.ts`, built on Astro's `getViteConfig`, so `import.meta.env`, extensionless imports, TSX and `.astro` imports behave as in the site). `tests/unit/*.test.ts` run in Node: pure logic, gateways with a stubbed `fetch` and fake timers, dictionaries and content, and `.astro` components rendered through the Astro Container API. `tests/unit/*.test.tsx` run in jsdom with Testing Library: React islands.
- **`npm run test:e2e`** runs `astro build`, then Playwright (`playwright.config.ts`) against `npm run preview` in the local Google Chrome (`channel: 'chrome'`), in three projects (mobile 375, tablet 768, desktop 1440), for `/` and `/en/`. It covers built-page facts: language and alternate links, rendered dictionary strings, console and network errors, horizontal overflow, no-JS rendering, reduced motion, forced colours and print. Every run starts from a fresh build.

Every AC gets a tier in the test plan:

| Tier | Runner | RED-first |
|---|---|---|
| `unit` | Vitest, Node environment (`.test.ts`) | Yes |
| `island` | Vitest, jsdom + Testing Library (`.test.tsx`) | Yes |
| `e2e` | Playwright on a fresh build, three viewports, both locales | Yes |
| `type` | `npx tsc --noEmit -p tsconfig.json` (`.ts` / `.tsx`; `.astro` imports typed by `tests/astro-modules.d.ts`) | Gate |
| `build` | `npm run build` (page count) and `npm run build:ds` | Gate |
| `browser` | `browser-tester` | No oracle: Figma fidelity, visual judgment, keyboard flows, timing-dependent metrics (layout shift, LCP) |

Known defects outside the slice may be recorded with `test.fail(condition, 'Known defect: …')`, only after the test was run once without the annotation and failed for the stated reason. New work never uses `test.fail`, `test.skip` or `.only` to get green. Node 22.12+ is required (jsdom 31 needs 22.22.2+); CI does not run the tests yet.

## The workflow

Track the run with TaskCreate/TaskUpdate. Run the phases in order.

### Phase 0: Ground truth

Delegate read-only reconnaissance to a cheap model and keep only the report:

```
Agent(
  subagent_type: "Explore",
  model: "haiku",
  description: "Discover repo ground truth",
  prompt: "<paths to survey>; report with file:line: build/test commands, existing tests touching the slice, routes per locale, where each string in scope lives (src/i18n/ui.ts, island dictionaries, content JSON, page props), DS components and tokens involved, and the LANDING-STRUCTURE.md sections / WEB rows in scope"
)
```

Spot-check what it reports. Facts to re-check on every run:

- i18n is per route (`src/pages/` and `src/pages/en/`); Astro components use `useTranslations` from `src/i18n/utils.ts` over `src/i18n/ui.ts`, which falls back to Ukrainian for a missing key; each island in `src/components/islands/` carries its own uk/en dictionary and reads `<html lang>` after hydration. `src/i18n/translations.ts` and `src/consts/strings.ts` are imported nowhere.
- Known defects recorded with `test.fail` in `tests/e2e/landing.spec.ts`: images without `width`/`height`; content hidden at `opacity: 0` without JavaScript; the FAQ island rendering Ukrainian on `/en/` before hydration.
- `src/services/api.ts` calls `/api-proxy` in dev, but `astro.config.mjs` defines no proxy; outside dev it calls the production API.
- The DS kit, `src/styles/theme.css` and the DS build configs are uncommitted on the current branch: a git worktree made from `HEAD` does not contain them.

### Phase 1: Requirements analysis (Opus)

One inline analysis call (its input is mostly the per-run reading list, so a fixed agent buys little):

```
Agent(
  subagent_type: "general-purpose",
  model: "opus",
  description: "Analyze landing requirements",
  prompt: "<read-only brief from assets/agent-brief-template.md: the LANDING-STRUCTURE.md sections to read in full, the current pages/components, and the map sections below>"
)
```

It writes **one requirements map** to disk that catalogs: sections and routes with their states per breakpoint and locale; every claim with its claim-gate flag and the app/backend code that proves it; the uk and en source of every string; build-time data (prices, the /help FAQ) and its failure behavior; the categories C1..Cn, each with owned sections/files and a scope paragraph; cross-cutting concerns (locale parity, the typography pass, the JS budget of WEB-24, consent, SEO) and known gaps (placeholders, unverified claims, anything currently faked).

Then **checkpoint with the user**: the category split, where specs live (`references/sdd-artifacts.md` §"House style"), orchestration depth, and v1 scope (usually one foundation category, then one section category, then review before fanning out). See `references/orchestration-playbook.md` §"Category split".

### Phase 2: Per-category SDD (dedicated agents, Opus)

Two calls in sequence; each prompt carries only the per-run context:

```
Agent(
  subagent_type: "sdd-spec-author",
  description: "Spec C1: requirements + architecture + UX",
  prompt: "Category: C1 <name>. Sources: LANDING-STRUCTURE.md §<n>, WEB-<n>, O-<n>. Figma nodes: <ids>. Reference implementation: <files>. Output: <spec dir> in <house style>. Frozen: <decisions not to re-fork>."
)
```
→ ground truth, requirements (US/BR/AC/OQ), architecture with `## Issues`, and UX for sections with UI, grounded in Figma, the spec's copy and the DS kit.

```
Agent(
  subagent_type: "sdd-test-planner",
  description: "Test plan + RED tests for C1",
  prompt: "Spec: <spec dir>/01-requirements.md + 02-architecture.md (+ 02-ux.md). Write 03-test-plan.md, fixtures under tests/fixtures/<slice>/, and the RED tests under tests/unit/ and tests/e2e/<slice>.spec.ts."
)
```
→ the AC → tier → test map in RED-first order, hand-computed fixtures, and Vitest and Playwright tests proven to fail now for the right reason.

Then **the orchestrator verifies**: the artifacts exist, the fixtures satisfy their invariants, the new tests fail now for the stated reason (run `npm test` and `npm run test:e2e` yourself and read the failure messages), and every `## Issues` item is surfaced. Checkpoint the flagged decisions with the user before implementation.

### Phase 2.5: Persona spec-verification

A spec can satisfy every AC and still miss the visitor. Run the relevant personas in parallel before implementation:

```
Agent(
  subagent_type: "persona-advocate",
  description: "Persona spec-verification: <persona> on C1",
  prompt: "Persona: <seller | platform-owner>. Mode: verification of a PROPOSED design. Read <spec dir>/01-requirements.md, 02-ux.md, 02-architecture.md. Say what is missing or wrong for this persona, citing the BR/AC/section."
)
```

A finding that reveals a real gap becomes an `## Issues` entry, resolved by the user or a documented architect judgment before Phase 3. Personas check whether the page serves a person; the test planner checks whether the spec is testable.

### Phase 3: Per-category TDD (`tdd-developer`, Sonnet; orchestrator verifies)

```
Agent(
  subagent_type: "tdd-developer",
  isolation: "worktree",   // parallel developers only; see the playbook on worktree setup
  description: "TDD C1 blocks 0-2",
  prompt: "Spec: <spec dir>/{01-requirements,03-test-plan}.md. Reference implementation: <files>. Scope: blocks 0-2 (AC-1..AC-9); OUT: <later blocks>. Wiring files you may edit (serial run only): <named files or none>. Already solved: <facts>; do not re-diagnose."
)
```

The agent carries its own ground rules; do not restate them. Then, always and never delegated, **the orchestrator verifies** from the repo root (`TS=.claude/skills/dev-team-sdd-tdd/scripts/test-summary.sh`):

```
rm -rf dist test-results
$TS npm run build
$TS npm run build:ds                       # when src/components/ds/**, theme.css or the DS build configs changed
$TS npx tsc --noEmit -p tsconfig.json
$TS npm test
$TS npm run test:e2e                       # rebuilds, then runs Playwright on the fresh build
python3 .claude/skills/clean-code-review-orchestrator/scripts/review_diff_analyzer.py
```

Read the real output, not the summary: the build log's page count matches the routes; the Vitest and Playwright totals match the test plan (a lower count means tests were filtered or never collected); no new `test.fail`, `test.skip`, `.only` or `it.todo` appeared in the diff; the changed strings are in `dist/index.html` and `dist/en/index.html`; the analyzer shows no shared-wiring file touched beyond what the brief allowed. Fix genuinely environmental blockers yourself after confirming they are environmental. Only a clean run of your own makes the category done. **Never wrap this verification in a subagent.**

### Phase 3.5: Browser verification

The e2e suite proves the facts it asserts; it does not judge Figma fidelity, visual quality, keyboard flows or timing-dependent metrics. After the orchestrator's verification and the central merge:

```
Agent(
  subagent_type: "browser-tester",
  description: "Browser QA pass: C1",
  prompt: "Test target: <sections / ACs with tier browser>. Serve: fresh npm run build + npm run preview. Widths: 375, 768, 1024, 1440. Locales: / and /en/. Spec source: <path>. Report to <path>; screenshots to .claude/skills/browser-testing/tmp/<run-id>/."
)
```

It drives Chrome and returns a judged QA audit through `browser-tester-analyst`. Every report states its boundary: a local preview in Chrome, not GitHub Pages (custom 404, redirect pages, caching) and not other browsers.

### Phase 4: Continue or fan out

After the first foundation and section categories are verified, decide with the user whether to fan out. Parallel `tdd-developer` calls run in worktrees. **Shared wiring is merged by the orchestrator, never edited by a parallel feature agent:**

- `src/layouts/Layout.astro`; the route files under `src/pages/` and `src/pages/en/`;
- `src/i18n/ui.ts`, `src/i18n/utils.ts` (and `src/i18n/translations.ts`, `src/consts/strings.ts` while they exist);
- `src/content/config.ts` and the shared collection files `src/content/*/all.json`;
- `src/styles/theme.css`, `src/styles/global.css`; the DS barrel `src/components/ds/index.ts` and safelist `src/components/ds/ds.css`;
- `astro.config.mjs`, `vite.ds.config.mjs`, `tsconfig*.json`, `package.json`, `package-lock.json`, `.github/workflows/deploy.yml`;
- the test setup: `vitest.config.ts`, `playwright.config.ts`, `tests/astro-modules.d.ts`, and the site-wide suite `tests/e2e/landing.spec.ts` (slices add their own `tests/e2e/<slice>.spec.ts` and `tests/unit/` files);
- the `public/` root files (`CNAME`, `robots.txt`, `site.webmanifest`, `.well-known/`).

In a serial run the brief may hand the single developer named wiring files. See `references/orchestration-playbook.md` §"Parallel fan-out". After the merge, verify in the browser again (Phase 3.5).

### After Phase 3.5: this skill's scope ends here

The lifecycle continues with steps this skill does not own; Phase 3.5 is not the finish line:

- **Persona implementation review**: `persona-advocate` on the built pages (does the shipped page deliver what Phase 2.5 expected?).
- **Code review** via the `clean-code-review-orchestrator` skill; every confirmed finding is fixed test-first (or browser-verified, per tier) by `tdd-developer` and re-reviewed until the verdict is `APPROVED`.
- **Security and privacy review** when the slice touches the signup form, consent or analytics, third-party scripts, or a new build-time data source: the built-in `security-review` skill, or escalate to the owner.
- **Launch**: the owner's (store listings, legal pages, counsel, price sign-off; `LANDING-STRUCTURE.md` §20 "Launch sequence", §21).

## Role → agent → model map

Dedicated agents pin their model and effort in frontmatter, so the call omits `model:`; the two inline calls set it.

| Role | `subagent_type` | Model | Phase | Output |
|---|---|---|---|---|
| Ground-truth scout | `Explore` | `haiku` | 0 | commands, routes, string sources, house style |
| Requirements analyst | inline `general-purpose` | `opus` | 1 | requirements map, category split |
| Spec author (BA + architect + UX) | `sdd-spec-author` | `opus` | 2 | ground truth, requirements, architecture + `## Issues`, UX |
| Test planner (QA) | `sdd-test-planner` | `opus` | 2 | `03-test-plan.md`, fixtures, RED Vitest and Playwright tests |
| Persona verifier | `persona-advocate` | `sonnet` | 2.5, after 3.5 | one vantage point (`seller` or `platform-owner`) |
| Developer | `tdd-developer` | `sonnet` | 3 | RED → GREEN implementation |
| Browser tester | `browser-tester` → `browser-tester-analyst` | `sonnet` | 3.5 | raw observations, judged QA audit |
| Orchestrator (this agent) | none | current | all | checkpoints, **independent verification**, shared-wiring merge |

Code review uses the `code-review-*` agents through `clean-code-review-orchestrator`.

## Additional resources

- **`references/orchestration-playbook.md`**: briefing agents, the category split, checkpointing, worktrees and the shared-wiring merge, model-tiering rationale.
- **`references/sdd-artifacts.md`**: house style (the landing spec's identifiers and where SDD packages live), the artifact set, writing ACs per breakpoint and locale, fixtures as oracles.
- **`references/tdd-loop.md`**: the test stack and its conventions, the RED → GREEN loop per tier, developer ground rules, what a trustworthy report contains.
- **`references/verification-lessons.md`**: the traps behind "looked done": stale `dist/`, dev-only behaviour, filtered or annotated tests, the phantom environment defect, the test that defends the bug, the section missing from `/en/`.
- **`assets/agent-brief-template.md`**: the per-run brief; the full template only for the inline analyst.
- **`scripts/test-summary.sh`**: runs a build or test command, keeps the log, prints the verdict and failures.
- **`clean-code-review-orchestrator`** skill: the code-review step.
- **`browser-testing`** skill: the discipline `browser-tester` and `browser-tester-analyst` load.

## The dedicated agents

Defined in `.claude/agents/`:

- Lifecycle: `sdd-spec-author`, `sdd-test-planner`, `persona-advocate`, `tdd-developer`, `browser-tester` (hands off to `browser-tester-analyst`).
- Review (via `clean-code-review-orchestrator`): `code-review-architect`, `code-review-solid-patterns`, `code-review-clean-code`, `code-review-web-specialist`, `code-review-testability-qa`, `code-review-ui-designer`.

Each lifecycle agent states its input contract and output contract (an artifact on disk plus a summary) and carries its fixed rules, so a call supplies only what varies per run.
