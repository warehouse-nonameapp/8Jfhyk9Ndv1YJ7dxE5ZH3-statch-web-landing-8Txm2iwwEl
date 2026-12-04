---
name: clean-code-review-orchestrator
description: Code review orchestrator for the Statch landing (Astro 5, React 19 islands, Tailwind v4, the React DS kit, uk/en i18n, static GitHub Pages hosting). Reviews git diffs or committed files/directories against clean architecture boundaries for a static site, SOLID and design patterns, Clean Code, web-platform correctness (hydration, accessibility semantics, SEO, performance, security and privacy), design fidelity to Figma and the DS tokens, and testability, with the repo's house rules taking precedence. Spawns specialized reviewer subagents in parallel, verifies their evidence, deduplicates, resolves trade-offs and renders a verdict (APPROVED, CHANGES_REQUESTED, COMMENT) with concrete fixes.
version: 0.1.0
model: opus
---

# Clean Code Review Orchestrator

Review changes to the Statch landing with a team of specialist subagents, verify every finding against the source, and render one verdict with copy-pasteable fixes. Works on **git diffs** (uncommitted changes, a branch, a commit range) and on **committed files or directories**.

It is not a design-time threat model. `code-review-web-specialist` audits existing code for XSS, third-party scripts, consent and data leaks; a slice that changes the signup form, analytics or consent, or adds a build-time data source also gets a security review (the built-in `security-review` skill, or escalate to the owner).

## When to use

- A code review, PR review or audit of this repo, or of a path in it (`review src/components/islands`).
- After the `dev-team-sdd-tdd` implementation phase, before a slice is called done.
- A focused audit: Figma and token fidelity of a section, accessibility, SEO metadata, the JS budget.

## Review principles

0. **House rules win.** This repo's `CLAUDE.md` (its i18n section is outdated: routing is per locale and strings live in `src/i18n/ui.ts` and the islands), `.design-sync/conventions.md` and `.design-sync/NOTES.md` for the DS kit, and `LANDING-STRUCTURE.md` in the app repo (`docs/features/landing/`: §0.3 conventions, §20 `WEB-n` rows, design tokens and QA checklist) outrank every generic rule. A finding that contradicts them is discarded; a deviation from them is a finding.
1. **Boundaries hold.** Content and data (dictionaries, content collections, build-time fetches) stay separate from presentation; network and browser APIs stay behind `src/services/` or the island that owns them; the DS kit never imports site code.
2. **Comments.** No `CLAUDE.md` rule exists here; the owner's rule for the app repos is no code comments except doc comments on public contracts (the DS kit's JSDoc is a contract: `.design-sync` builds component docs from it). Until the owner confirms it for this repo, flag ticket and spec citations, commented-out code, changelog markers and "what" comments; a short "why" comment is a P4 note, not a defect.
3. **Landing invariants.** Claims true in the shipping app (§0.2); both locales for every string and route; no personal names; no hardcoded prices or invented copy; nothing sent to production or to analytics without consent.
4. **Design source of truth.** Figma landing file `30eMJtxBbLfPkvEjEuhfOf`, then `LANDING-STRUCTURE.md` tokens and copy, then the DS kit and `src/styles/theme.css`. No raw colours, sizes, radii or shadows where a token exists. WCAG 2.2 AA.
5. **No phantom findings.** Every finding cites `file:line` and quotes the code.
6. **Actionable.** Every P0–P2 finding carries a concrete before/after fix.

## Reviewer roster

| Subagent | Role | Model | Reference |
|---|---|---|---|
| `code-review-architect` | Architecture & boundaries | `opus` | `references/architecture-boundaries.md` |
| `code-review-web-specialist` | Web platform, accessibility semantics, SEO, performance, security & privacy | `opus` | `references/web-platform.md` |
| `code-review-ui-designer` | Figma, DS-kit and token fidelity, responsive states, visual accessibility | `sonnet` | `references/ui-ux-design-systems.md` |
| `code-review-solid-patterns` | Component and module design, patterns, data structures | `sonnet` | `references/solid-and-design-patterns.md` |
| `code-review-clean-code` | Naming, function size, SLAP, CQS, comments | `sonnet` | `references/clean-code-heuristics.md` |
| `code-review-testability-qa` | Checks and tests, testability, edge cases | `sonnet` | `references/testability-and-tdd.md` |

There is no database reviewer: the site has no database.

## Workflow

### Phase 1: Discovery and scope

1. **Mode**: path mode (a directory or files) or diff mode (working tree, branch, range).
2. Run `python3 .claude/skills/clean-code-review-orchestrator/scripts/review_diff_analyzer.py [<ref-or-path>]` from the repo root. It lists files with their kind (`ui`, `copy`, `logic`, `config`, `test`, `asset`, `docs`, `tooling`), the reviewers they call for, whether copy changed (`claims_check`), and the shared-wiring files touched. The kinds are path heuristics; confirm by reading the files.
3. Collect the house-rule paths for every reviewer. For UI changes, gather the Figma node ids and design context (`figma:figma-design-to-code` before `get_design_context`) for `code-review-ui-designer`, which has no Figma tools.
4. When `claims_check` is true, verify the changed claims yourself against the shipping app and backend code (read-only `git show` after a fetch) or run `persona-advocate` in implementation-review mode; reviewers do not do this.

### Phase 2: Parallel delegation

Spawn in one message, each with the scope, the house-rule paths and the per-run prompt from `assets/subagent-prompts.md`:

- any `ui`, `logic`, `config` or `test` file → `code-review-architect`, `code-review-solid-patterns`, `code-review-clean-code`, `code-review-web-specialist`, `code-review-testability-qa`;
- any `ui` file → also `code-review-ui-designer`;
- **re-review after fixes** → only the reviewers that reported findings, scoped to the fix diff (`git diff <before>..HEAD`).

### Phase 3: Evidence verification

Open every cited file and line with Read; confirm the code, the context and the names. Discard findings built on missing context. Re-check that a claimed violation is real: a token that does exist, a key that really is missing in en, an island that really lacks a directive.

### Phase 4: Synthesis

Apply `references/orchestration-and-synthesis.md`: deduplicate across reviewers (accessibility in particular is split between the web specialist and the UI designer), resolve conflicts, assign one severity:

- **P0 (Blocker)**: XSS or secrets exposure, personal data or analytics sent without consent, a false or unverifiable product claim on the page, a personal name, production data written by the page or a test, a broken build.
- **P1 (Critical)**: a section or string missing in one locale, a primary CTA or control unusable by keyboard or screen reader, a broken boundary (DS kit importing site code, network calls inside presentational components), an LCP or CLS regression on the hero.
- **P2 (Major)**: SOLID violations, raw values where a token exists or a divergence from Figma, missing `width`/`height`, an unnecessary island or `client:load` over the JS budget, duplicated dictionaries, untestable logic.
- **P3 (Minor)**: Clean Code smells, naming, small spacing differences, redundant comments.
- **P4 (Nit)**: cosmetic preferences.

### Phase 5: Verdict and report

1. **Verdict**: `CHANGES_REQUESTED` for any P0, any P1, or three or more P2; `COMMENT` for one or two P2 or several P3; `APPROVED` only with zero confirmed findings of any severity. Owner rule carried over from the app repos: every confirmed finding is fixed before proceeding; only findings proven wrong, with evidence, stay open, and "accepted" or "deferred" is not a resolution.
2. Write the report from `assets/review-report-template.md`, with clickable `file:line` links and the fixes.

## Bundled references and assets

- `references/architecture-boundaries.md`: the layers of a static Astro site with islands, dependency direction, the DS-kit boundary, build time vs runtime.
- `references/web-platform.md`: Astro and React islands, hydration, accessibility semantics, SEO and i18n metadata, performance and the JS budget, security and privacy, static hosting.
- `references/ui-ux-design-systems.md`: Figma first, tokens, the DS kit, responsive states, visual accessibility, images and motion.
- `references/solid-and-design-patterns.md`: SOLID and patterns for TypeScript, React and Astro components.
- `references/clean-code-heuristics.md`: naming, functions, CQS, error handling, the comment policy.
- `references/testability-and-tdd.md`: the test tiers of this repo, F.I.R.S.T., test smells, what makes a module testable.
- `references/orchestration-and-synthesis.md`: dispatch, severity matrix, conflict resolution, verdict.
- `assets/subagent-prompts.md`: per-run prompts.
- `assets/review-report-template.md`: the report format.
- `scripts/review_diff_analyzer.py` (tested by `scripts/test_review_diff_analyzer.py`): scope, kinds, reviewers, shared wiring.
