# UI/UX & Design-System Review Standards (Statch landing)

## 0. Sources of truth (in order)

1. **Figma landing file** `30eMJtxBbLfPkvEjEuhfOf` (node ids per section in `LANDING-STRUCTURE.md`; the release section is `1463:2986`). The orchestrator supplies node ids, screenshots or design context; without them, a fidelity finding is "unverified".
2. **`LANDING-STRUCTURE.md`** (app repo, `docs/features/landing/`): §0.3 visual conventions (section rhythm, surfaces, contrast, type, NBSP typography, mockup rules), §20 «Design tokens» and the `WEB-n` rows, and the copy decks (uk sections, EN §23).
3. **The DS kit and tokens in code**: `src/styles/theme.css` (`@theme`: colours such as `primary`, `neutral-01`…`05`, `card`, `band`; radii `card` 24, `control` 16, `chip`; shadows `card`, `float`, `phone`), components exported from `src/components/ds/index.ts`, and `.design-sync/conventions.md` (which utility classes the kit guarantees, content rules: one CTA label, `ExampleTag`, status chips).
4. **Copy**: from the copy decks only, uk and en; app strings inside rebuilt app elements stay exactly as the app renders them (§0.3).

Where the generic guidance below conflicts with these, these win.

## 1. Tokens and the kit

- **No raw values where a token exists**: hex colours, arbitrary Tailwind values (`p-[17px]`, `text-[#5D5F67]`), ad-hoc radii and shadows. Use the `theme.css` token utility (`text-neutral-02`, `rounded-card`, `shadow-float`) or `var(--…)`.
- **Spacing and type** follow Figma and §0.3 (section rhythm 80/48 px, the H1 style), not a generic 4/8 grid.
- **Kit first**: a hand-rolled button, chip, FAQ item, section wrapper or header where a DS component exists is a finding. A new visual pattern belongs in the kit (and design-sync), not inline in one section.
- **Legacy tokens**: `theme.css` still carries pre-release names (`text-main`, `text-gray`, `background-dark`) next to the release palette; new code uses the release names.

## 2. Responsive layout

- Mobile first with `md:`, `lg:`, `xl:` (`CLAUDE.md`); check 320, 375, 768, 1024 and 1440 px against the Figma mobile and desktop frames and the `WEB-n` rules (e.g. the two-column hero from 1024 px, WEB-27; the inset dark band, WEB-36).
- No horizontal overflow at 320 px; text reflows at 200 % zoom.
- Both locales fit: the longer en or uk string must not break a chip, button or price line (§20 QA checklist).

## 3. Visual hierarchy

- One primary CTA label everywhere (`.design-sync/conventions.md`, §0.3); secondary actions visually subordinate.
- Grouping and whitespace as in Figma; one «Приклад» tag per demo visual in its fixed position (O2).

## 4. State matrix (web)

For every interactive element: default, hover, `focus-visible` (2 px ring, offset 2, WEB-02), active/pressed, disabled, loading, error, success; for content: empty and failed states where data can be missing. A hover effect needs a focus equivalent.

## 5. Visual accessibility (WCAG 2.2 AA)

- **Contrast**: 4.5:1 for text, 3:1 for large text and UI graphics such as chevrons and focus rings (§0.3, R5-42: Neutral-02 `#5D5F67` instead of Neutral-03 on light surfaces).
- **Never colour alone**: status chips carry text; links in running text are underlined (WEB-25).
- **Target size**: at least 24 × 24 CSS px (2.5.8); 44 × 44 for primary touch targets on mobile.
- **Motion**: under `motion-safe:`; reduced motion shows the final state; no infinite loops.
- **Forced colours**: focus and selected states remain visible.

## 6. Images and mockups

- `width` and `height` on every image; WebP or SVG per the spec; lazy below the fold, eager with `fetchpriority="high"` for the hero (WEB-20).
- Phone mockups show shipped app screens, never the app Figma's «In review» designs (§0.3); app UI inside them is verbatim.
- Glyphs outside the self-hosted Mulish subsets («₴», «→») render in a fallback font unless handled (WEB-21).

## 7. Copy on the page

- Both locales present and from the copy rows; landing glossary (§0.3) for landing copy, app wording inside app elements.
- NBSP typography (§0.3, §20 «Typography pass») applied by the one build-time function, not typed by hand.
- No personal names; the counsel placeholder where a trader identity is needed.
