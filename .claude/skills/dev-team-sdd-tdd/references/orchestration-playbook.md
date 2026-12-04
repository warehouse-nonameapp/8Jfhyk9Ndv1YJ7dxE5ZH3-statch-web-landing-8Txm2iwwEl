# Orchestration Playbook

How the orchestrator runs the phases: briefing agents, splitting categories, checkpointing, fanning out, and tiering models.

## Model tiering rationale

Tiers are pinned per role in each agent's frontmatter (`model:`, `effort:`); only the inline `Explore` and `general-purpose` calls pass `model:`.

- **Opus**: work where a confident wrong answer is costly and hard to spot later: requirements analysis, claim verification against the app code, spec and UX authoring, test planning and hand-computed fixtures. An error here makes every downstream check wrong-but-green.
- **Sonnet**: throughput against a spec that already exists: RED → GREEN implementation, browser driving, persona passes, most review dimensions. The spec constrains the work.

The orchestrator runs on the session's model; its job is coordination and verification, not authoring.

## Keeping the orchestrator's context small

Most spend is re-reading accumulated context. Run one main session per phase, `/compact` at each checkpoint, and give every `tdd-developer` call one block group. `LANDING-STRUCTURE.md` is large: locate sections with `grep -n '^#'` and read them with offset/limit. Route builds and test runs through `scripts/test-summary.sh`, then verify against the real output (the build log, the runner totals and failure messages), not the summary alone.

## Invoking a role as a tool call

Roles are explicit `Agent` calls. For a dedicated agent pass `subagent_type`, omit `model:`, add `isolation: "worktree"` only for parallel developers, and give an input matching the agent's input contract: paths, scope, frozen facts, output location. Expect its output contract back: an artifact on disk plus a summary. Do not restate the agent's ground rules.

For the inline analyst, build the prompt from `assets/agent-brief-template.md`. A complete brief has:

1. **Role framing**: one role per agent.
2. **Required reading, in order**: explicit paths read in full (the requirements map, the `LANDING-STRUCTURE.md` sections, the current components and pages). Never "read the docs".
3. **What must not be re-forked**: owner decisions (`D-n`, `O-n`), frozen copy, the DS kit's component API, already-solved environment facts.
4. **Scope for this invocation**: bounded; for developers, the blocks and ACs in and out of scope.
5. **Ground rules** (inline calls only).
6. **Report-back contract**: for a developer, actual command output and counts, ACs green with evidence, honest partial work, and whether the build succeeds. Say plainly that every green claim is re-verified.

Run spec and analysis agents synchronously when their output gates the next step; long implementation or browser passes may run in the background.

## Category split (Phase 1 checkpoint)

The analyst proposes categories (C1..Cn). Before spending on specs, checkpoint on the real forks with AskUserQuestion:

- **Placement and house style**: where specs live (`references/sdd-artifacts.md` §"House style"), and whether new code goes into the Astro components, the DS kit, or both (the kit has its own build and consumers via `.design-sync`).
- **Orchestration depth**: phase by phase with the user in the loop (recommended) or a fully automated run (more cost, less visibility).
- **Scope for v1**: usually the foundation category first (layout shell, tokens, i18n wiring, build-time data), then one section category, then review, then fan out.

Specify and build the head-of-chain category first: the one the others depend on.

## Checkpointing with AskUserQuestion

Ask only when the answer changes what gets built: a spec-vs-Figma conflict, a claim the app does not support, a scope cut, a new dependency. Do not ask "should I proceed?" when the default is obvious; make the call, state it, move on. Put the recommended option first and label it "(Recommended)".

Typical forks for this site: a change to the shared test setup (configs, the site-wide e2e suite); a claim that `LANDING-STRUCTURE.md` makes but the shipped app code does not support; Figma and the copy deck disagreeing; a section that needs a build-time fetch from an endpoint that does not exist yet (D13); an island versus static HTML for an interaction (WEB-24 budget).

## Parallel fan-out (Phase 4)

Once the process is proven on the first two categories, the rest may run as parallel developers. The rules that prevent a clean-build-but-broken-page outcome:

- **Shared wiring belongs to the orchestrator.** The list is in `SKILL.md` Phase 4. Every parallel agent would edit `src/i18n/ui.ts`, the two index pages and the content JSON; they would race, and a forgotten merge leaves a section missing from one locale while every check of the section itself passes. Each developer reports its wiring needs precisely (file, keys and values in uk and en, the import and where it goes) and the orchestrator merges them after all developers finish.
- **Serial exception.** With one developer and no parallel work, the brief may name wiring files it may edit. Never in a fan-out.
- **Isolation.** Give each developer its own files (a section component, its island, its `tests/unit/` files and `tests/e2e/<slice>.spec.ts`). If trees would conflict, use `isolation: "worktree"`. A fresh worktree has no `node_modules` (run `npm ci`, which installs the lockfile's packages and adds none) and contains only committed files: uncommitted work, including `.claude/` itself, is absent until committed. Either commit first or pass the main checkout's absolute paths in the brief.
- **After the merge**, rebuild clean, re-run `npm test` and `npm run test:e2e`, and verify in the browser: a component that is built but not imported, not hydrated (`client:*` missing) or present only on `/` passes every per-section check.

## Continuing an agent vs. starting fresh

Use SendMessage to continue an agent with its context (e.g. the spec author revising after a checkpoint). Start a fresh call when the work is new or the previous agent went down a bad path; give the new one the corrected facts and an explicit "do not re-diagnose this".
