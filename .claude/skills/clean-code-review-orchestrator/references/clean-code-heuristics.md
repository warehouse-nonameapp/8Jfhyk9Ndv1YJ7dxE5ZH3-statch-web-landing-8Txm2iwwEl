# Clean Code Heuristics (TypeScript, React, Astro)

## 1. Names

- **Intention-revealing**: `retryDelayMs`, not `d`; `isValidEmail`, not `check`.
- **No disinformation**: `featureList` only if it is a list; `formatMoney` must not also parse.
- **Meaningful distinctions**: `ProductData` vs `ProductInfo` says nothing. Noise words (`Data`, `Info`, `Manager`, `Helper`, `Util`) hide responsibility.
- **One word per concept** across the repo: pick `locale` or `lang` for the same idea and keep it (today both exist: `Astro.currentLocale`, `getLangFromUrl`).
- **Components** are nouns (`PricingCard`); handlers say what they do (`openSignupDialog`), event props start with `on`.

## 2. Functions and components

- **Small, one thing, one level of abstraction** (SLAP, stepdown order). A component's markup is judged by the readability of its structure, not raw line count; logic inside it is judged as functions.
- **Arguments**: prefer an options object over more than three positional parameters; no boolean flag that switches behaviour (`render(true)`); UI state props such as `disabled` are not flag arguments.
- **No hidden side effects**: a function named `validateEmail` does not also set state.
- **Command-query separation**: a function either changes something or answers something.
- **Law of Demeter**: no reaching through objects (`props.data.items[0].meta.title`); pass what is needed.

## 3. Comments

House policy (see `SKILL.md` principle 2): the owner's no-comments rule from the app repos is pending confirmation here. Meanwhile:

- **Allowed**: doc comments on public contracts, notably the DS kit's JSDoc (design-sync builds component docs from it).
- **Findings**: ticket or issue references; spec and clause citations (`// WEB-14`, `// AC-7`: express the rule in names, keep the trace in the spec); comments explaining what the next lines do; commented-out code; changelog or author notes; noise that restates a name. Section-label comments in markup (`{/* Mobile Floating Footer */}`) usually mean a component wants extracting.
- A short "why" comment is a P4 note until the policy is confirmed.

## 4. Errors and absence

- Model outcomes as discriminated unions (`{ success: true } | { success: false; errorCode: string }`), not thrown strings or magic values.
- Keep distinct failures distinct (network vs validation vs already-registered); do not collapse them into `"unknown"` when the cause is known.
- `undefined` for "absent" is fine in TypeScript when the type says so; flag absence encoded as `""`, `0` or `"unknown"` where the reader cannot tell it from a real value.
- Do not swallow errors silently; at build time, fail the build.

## 5. Smells

| Smell | Example here | Refactoring |
|---|---|---|
| Duplicated knowledge | A string in `ui.ts` and again in an island's dictionary | One source; pass strings as props |
| Magic values | `768` breakpoint in a hook, `#1C4FD8` in a component | Tokens and shared constants |
| Dead code | Unimported modules, unused keys | Delete; git keeps history |
| Feature envy | A component formatting prices from raw API fields | Move formatting to the price module |
| Speculative generality | A config option nobody sets | Remove until needed |
| Boy-scout misses | A typo or a misleading name next to the change | Fix it in passing |
