# Per-run Prompts for the Reviewers

Each reviewer is a project agent in `.claude/agents/` and already carries its checklist, house-rule precedence, model tier and output contract. The orchestrator's prompt supplies only what varies per run. Spawn all of them in one message.

## Common header (every reviewer)

```markdown
Scope: <diff ref, e.g. `git diff main...HEAD`, or the paths under review>.
Files in scope: <the analyzer's file list for this reviewer's kinds>.
House rules to read first: CLAUDE.md (i18n section outdated: per-locale routes, strings in src/i18n/ui.ts and in each island), .design-sync/conventions.md and .design-sync/NOTES.md when src/components/ds/ or src/styles/theme.css is in scope, LANDING-STRUCTURE.md (app repo, docs/features/landing/) sections <§n / WEB-n / O-n> for this change.
Spec for this change: <docs/sdd/<slice>/01-requirements.md, 02-ux.md, 02-architecture.md, or "none">.
Return findings in your output contract only, each with file:line and quoted evidence. House rules of this repo override the generic rules in your reference.
```

## Per reviewer additions

- **`code-review-architect`**: "Shared-wiring files touched (from the analyzer): <list>. Check that each change there matches what the spec's file plan asked the orchestrator to merge."
- **`code-review-web-specialist`**: "Built output to inspect: `dist/index.html`, `dist/en/index.html` <and other routes in scope> from a fresh build at <time>. Islands in scope and their directives: <list>."
- **`code-review-ui-designer`**: "Figma context: <node ids per breakpoint, screenshot paths, or design-context excerpts>; without it, mark fidelity findings unverified. Copy rows in scope: <§n row ids, EN §23 rows>."
- **`code-review-solid-patterns`**: nothing extra.
- **`code-review-clean-code`**: nothing extra.
- **`code-review-testability-qa`**: "Tests and test plan in scope: <paths>. Developer's report with the RED and GREEN output: <path or excerpt>."

## Re-review after fixes

```markdown
Re-review only the fix diff: `git diff <before>..HEAD`. Your previous findings: <list with ids>. For each, say fixed (with file:line), not fixed, or proven wrong (with evidence). Report new findings in the fix diff only.
```
