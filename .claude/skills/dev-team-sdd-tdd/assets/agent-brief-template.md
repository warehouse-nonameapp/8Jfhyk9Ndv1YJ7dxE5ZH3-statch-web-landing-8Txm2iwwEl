# Agent Brief Template

**Scope:** use the FULL template (with the Ground-rules block) only for the inline `general-purpose` requirements-analyst call. For the dedicated agents (`sdd-spec-author`, `sdd-test-planner`, `tdd-developer`, `browser-tester`, `persona-advocate`), supply ONLY Required reading, Frozen facts, Scope and Report back: they carry their own ground rules, and restating them reintroduces drift.

Fill this in as the `prompt` of an `Agent(...)` call and delete the guidance in parentheses. One role per agent. Dedicated agents carry model and effort in frontmatter, so omit `model:`; set it only on the inline analyst call (`opus`).

---

You are acting as the **[ROLE, e.g. Requirements Analyst]** for **[CATEGORY, e.g. "C2: Pricing and plan card (§14, WEB-14, WEB-22, WEB-23)"]** on the Statch landing (`statch-web-landing-astro`). [One sentence on the product and the constraint, e.g. "Read-only: write the requirements map, no code."]

## Required reading before you write anything (in this order)

(Explicit paths, read IN FULL. For `LANDING-STRUCTURE.md`, give the sections and line ranges. Never "read the docs".)

1. `[~/StudioProjects/WarehouseManagement/docs/features/landing/LANDING-STRUCTURE.md §0, §14, §20 (lines …)]`: [why]
2. `[docs/sdd/…/00-ground-truth.md]`: [why]
3. `[src/components/…, src/pages/index.astro, src/pages/en/index.astro]`: [the current behaviour]
4. …

## What already exists and must NOT be contradicted or re-forked

(Owner decisions, frozen copy, the DS kit's component API, already-solved environment facts with "do not re-diagnose this".)

- [e.g. "Prices are never typed by hand; they come from the build-time snapshot (LANDING D13, WEB-23). The endpoint does not exist yet; that is a known gap, not something to fake."]
- [e.g. "Astro Container tests fail under jsdom with an esbuild `TextEncoder` error; they live in `.test.ts` files and run in Node. Known, do not re-diagnose."]
- [e.g. "A fresh worktree needs `npm ci` before `npm run build`; known, do not re-diagnose."]

## Scope for THIS invocation

- In scope: [e.g. "Blocks 0–2 of the test plan (AC-1 … AC-9)."]
- Out of scope (later agent): [e.g. "the FAQ group, motion (WEB-01)."]
- Shared-wiring files you may edit: [named files for a serial run, or "none: report the changes"].
- Write artifacts to: `[path]`

## Ground rules (inline analyst only)

- Read-only: do not write or edit code.
- Every claim about the app is checked against the shipping code (`git show <ref>:<path>` after a fetch) and cited as `ref:file:line`; a claim you could not verify is marked **[unverified]**.
- No personal names anywhere; both locales for every string; nothing invented.
- Flag every conflict between the spec, Figma and the code; do not resolve it silently.

## Report back

(State the contract, and that every green claim is independently re-run from a clean build.)

Report: [for a developer] each AC with its RED failure text and GREEN evidence (test names and the ACTUAL Vitest / Playwright totals); ACs not done and why; `browser` ACs awaiting the browser pass; deviations and fixture defects found; the shared-wiring changes to merge, per file and locale; whether `npm run build` succeeds and its page count; the final Vitest and Playwright totals. Your green claims will be re-run from a clean state, so report only what you saw pass.
