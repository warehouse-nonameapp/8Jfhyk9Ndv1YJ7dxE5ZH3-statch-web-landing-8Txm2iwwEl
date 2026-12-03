# SOLID, Patterns & Data Structures (TypeScript, React, Astro)

## 1. SOLID, applied to components and modules

- **SRP**: one reason to change. A component that fetches, formats, renders and tracks analytics has four. Smells: files over ~200 lines, a component with its own dictionary, validation, network and animation (the beta-signup island today).
- **OCP**: add a section, chip status or price period by adding data or a variant, not by editing a growing `if`/`switch` chain on strings. Exhaustive `switch` over a union type with a `never` check is the TypeScript form.
- **LSP**: a variant of a component accepts the same props contract; no prop that only some variants honour silently.
- **ISP**: small, specific props interfaces; no "pass the whole content entry" when the component needs two fields.
- **DIP**: logic receives its collaborators (`fetch`, a clock, configuration) as parameters or from one composition point; it does not reach for `import.meta.env`, `window` or `Date.now()` internally. This is also what makes it testable without Vite.

## 2. Patterns that fit this site

| Pattern | Use here |
|---|---|
| Composition over inheritance | Sections built from DS components and slots |
| Discriminated unions | Async and form states (`idle` / `submitting` / `success` / `already` / `error`) |
| Strategy (a map of functions) | Per-locale or per-currency formatting |
| Gateway | `src/services/` wraps the network; components never call `fetch` |
| Single source of truth | One dictionary per locale, one price snapshot, one token file |
| Build-time data module | Fetch, validate and freeze data during `astro build` |

## 3. Anti-patterns

- God component; anemic props objects passed through five levels (prop drilling) where a slot or a smaller tree would do.
- Primitive obsession: a locale as any `string` instead of `'uk' | 'en'`; money as a preformatted string passed around.
- Shotgun surgery: adding a locale string means editing three files.
- Speculative generality: abstractions for a second consumer that does not exist (YAGNI), and premature `useMemo`/`useCallback` without a measured problem.

## 4. Data structures and efficiency

The data here is small; correctness and clarity beat micro-optimization. Still flag:

- O(N²) scans inside render (finding entries by `filter` in a loop over the same list): build a `Map` once.
- Recomputing static data on every render or on the client when it could be computed at build time.
- Allocating new object or array props inline for memoized children (only where it causes measured re-renders).
- Immutable data by default: `as const`, `readonly` arrays, no mutation of imported content.
