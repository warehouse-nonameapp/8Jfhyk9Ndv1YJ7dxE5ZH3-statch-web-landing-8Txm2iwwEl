# Review Orchestration: Protocol & Synthesis

## 1. Phases

1. **Discovery**: mode, `review_diff_analyzer.py`, house-rule paths, Figma context for UI, claims to verify.
2. **Parallel dispatch**: one message, one `Agent` call per reviewer the analyzer suggests (re-reviews: only reviewers with findings, scoped to the fix diff).
3. **Evidence verification**: open every cited line; drop phantoms.
4. **Synthesis**: deduplicate, resolve conflicts, assign one severity.
5. **Verdict and report**.

## 2. Severity matrix

| Severity | Definition | Action | Examples |
|---|---|---|---|
| **P0 Blocker** | Security or privacy breach, false claim, legal exposure, broken build | Fix before merge | `set:html` with untrusted input; analytics before consent; a feature claim the shipping app does not support; a personal name; a test posting to the production API |
| **P1 Critical** | A broken invariant or a visitor-facing failure | Fix before merge | A section missing on `/en/`; primary CTA unusable by keyboard; DS kit importing site code; LCP element animated from opacity 0 |
| **P2 Major** | Design, fidelity or maintainability defect | Fix before merge (owner rule) | Raw colour instead of a token; divergence from Figma; missing image dimensions; duplicated dictionary; an unneeded `client:load` island |
| **P3 Minor** | Clean Code smell | Fix in this change | Unclear name; long function; spec citation in a comment |
| **P4 Nit** | Cosmetic | Fix or prove wrong | Import order, a short "why" comment pending the comment policy |

## 3. Conflict resolution

0. **House rules beat generic rules**: `CLAUDE.md`, `.design-sync/` conventions and `LANDING-STRUCTURE.md` decisions (§0.3, `WEB-n`, `O-n`) override the references. Spacing follows Figma and §0.3, not a grid; app strings in app elements stay verbatim even when the landing glossary differs.
1. **Correctness, privacy and truthfulness beat style.**
2. **Accessibility beats visual preference**, but Figma decisions already made for contrast (O8, R5-42) are the reference.
3. **KISS and YAGNI beat speculative abstraction**: on a site this size, a new interface or context provider must earn its place.
4. **Static beats hydrated**: when a reviewer proposes an island for convenience and another flags the JS budget, the budget wins unless the interaction needs JavaScript.
5. **Boundaries beat shortcuts**: a `fetch` inside a presentational component is not acceptable because it is short.

## 4. Deduplication notes

- Accessibility is split: semantics and behaviour (web specialist), visual contrast, target size and focus visibility (UI designer). Merge overlapping findings under the more severe one.
- Duplicated strings show up as architecture (one source of truth), clean code (duplication) and testability (parity untestable); report once, under architecture.

## 5. Verdict

- **`CHANGES_REQUESTED`**: any P0, any P1, or three or more P2.
- **`COMMENT`**: one or two P2, or several P3.
- **`APPROVED`**: zero confirmed findings of any severity. Every confirmed finding is fixed before proceeding; only findings proven wrong, with evidence, stay open.
