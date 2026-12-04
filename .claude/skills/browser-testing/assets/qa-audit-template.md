# <Area> Browser Audit — <YYYY-MM-DD>

<!--
Fill in and save where the caller says (e.g. docs/sdd/<slice>/05-qa.md or a qa/ folder). Delete these comments.
Every finding must be fixable from this report alone: severity, section, locale and width, repro, evidence, owning files.
-->

<One line: scope and method, e.g. "Browser pass of C2 (§14 pricing, AC-1…AC-12) on a local preview of a fresh build, Chrome, uk and en at 320/375/768/1024/1440, driven with read-act-read; automated checks by `npm run test:e2e`.">

Build under test: `<commit or working tree state>`, `npm run build` → `<N> page(s)`. Served: `<preview URL>`. Browser: `<Chrome version>`. Screenshots: `<run-dir>/NN_<locale>_<width>_<step>.png`. Automated suite: `npm run test:e2e` → `<N> passed` (`<M>` recorded known defects), unexpected failures: `<list or none>`.

---

## Severity legend

- **BLOCKER**: breaks a stated invariant or makes the page unusable or unshippable.
- **HIGH**: spec-mandated behaviour missing or materially wrong, visible to every visitor at a target width.
- **MEDIUM**: a real defect with narrower impact or a workaround.
- **LOW**: polish or consistency.

---

## BLOCKERS

### B1. <Short title naming the defect, not the symptom>

<Confirmation strength, e.g. "Seen in both locales at 375 and 768; cross-checked in source.">

- **Section / AC:** <§n or section name, AC-n, WEB-n>
- **Locale / width:** <uk, en / measured innerWidth>
- **Repro:** <exact steps from a fresh tab and first-visit state>
- **Observed:** <what the browser showed: text, tree fact, console line, metric>
- **Expected:** <what the spec, copy row or Figma node requires>
- **Evidence:** <screenshot paths; console or network excerpt; failing Playwright test and its message>
- **Confounds ruled out:** <viewport confirmed; island hydrated; consent reset; fresh build; no stub active>
- **Owning files:** `<src/components/...>`, `<src/i18n/ui.ts key>`, `<src/pages/en/index.astro>`
- **Fix shape:** <missing import in one locale, missing key, missing client directive, raw value instead of token, missing image dimensions, claim not allowed by the spec; small patch or a spec change>

---

## HIGH

### H1. <title>
<Same fields.>

---

## MEDIUM

### M1. <title>
<Same fields.>

---

## LOW

### L1. <title>
<Same fields; may be terser, still with the owning file and screenshot.>

---

## Unverifiable observations

<Driver notes that lacked the evidence to judge (no screenshot, no re-read, unconfirmed viewport), excluded rather than guessed at.>

## Boundary: what this pass did and did not cover

- Exercised: <sections, ACs, widths, locales, keyboard, media variants>.
- Not exercised: <always: the deployed GitHub Pages site, browsers other than Chrome; plus e.g. the real signup response (stubbed), the Clarity load (guarded), anything the automated suite did not run>.
