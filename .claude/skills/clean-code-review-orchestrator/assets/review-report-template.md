# Code Review Report

**Target scope**: `[branch / diff range / paths]`
**Date**: `[YYYY-MM-DD]`
**Verdict**: **[ APPROVED | CHANGES_REQUESTED | COMMENT ]**

---

## Summary and scorecard

| Dimension | Reviewer | Status | Key point |
|---|---|---|---|
| Architecture & boundaries | `code-review-architect` | [Pass / Warning / Fail] | [content vs presentation, DS-kit boundary, single sources of truth] |
| Web platform | `code-review-web-specialist` | [Pass / Warning / Fail] | [hydration, accessibility semantics, SEO, performance, privacy] |
| UI & design system | `code-review-ui-designer` | [Pass / Warning / Fail / Not run] | [Figma fidelity, tokens, kit, states, visual accessibility] |
| SOLID & patterns | `code-review-solid-patterns` | [Pass / Warning / Fail] | [responsibilities, injection, patterns] |
| Clean Code | `code-review-clean-code` | [Pass / Warning / Fail] | [naming, size, comments] |
| Testability | `code-review-testability-qa` | [Pass / Warning / Fail] | [tiers, RED evidence, edge cases] |
| Claims and locales | orchestrator | [Pass / Fail / Not in scope] | [claims checked against the shipping app; uk/en parity; no personal names] |

### Findings by severity

- **P0**: `X` · **P1**: `X` · **P2**: `X` · **P3**: `X` · **P4**: `X`

---

## P0 and P1: must fix

### [P0/P1-01] [Short title]
- **File**: `[path:line]`
- **Dimension and reviewer**: `[e.g. Web platform / code-review-web-specialist]`
- **Rule**: `[e.g. analytics before consent (D8) / section missing on /en/ / DS kit imports site code / house rule <doc>]`
- **Impact**: [what breaks for whom]
- **Evidence**:
  ```[astro|tsx|ts|css]
  [problematic code]
  ```
- **Fix**:
  ```[astro|tsx|ts|css]
  [corrected code]
  ```

---

## P2: must fix

### [P2-01] [Short title]
- **File**: `[path:line]`
- **Dimension and reviewer**: `[...]`
- **Rule**: `[e.g. raw colour instead of a theme.css token / missing image dimensions / duplicated dictionary]`
- **Fix**: [explanation and code]

---

## P3 and P4

- **`[path:line]`**: [P3/P4] [concise fix]

---

## Positive highlights

- [Patterns worth keeping]

---

## Action plan and verification

- [ ] 1. [Fix for P0/P1]
- [ ] 2. [Fix for P2]
- [ ] 3. Re-verify from a clean state: `rm -rf dist && npm run build`, `npm run build:ds` when the kit changed, `npx tsc --noEmit -p tsconfig.json`, `npm test`, `npm run test:e2e`, then the browser pass for UI changes.
