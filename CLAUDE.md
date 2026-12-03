# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Landing page for **Statch** — a mobile inventory/sales tracking app. Built with Astro (static site generator) + React islands for interactivity. Bilingual: Ukrainian (default) / English. Deployed to GitHub Pages at https://statch.io.

## Commands

```bash
npm run dev      # Dev server at http://localhost:4321
npm run build    # Production build to ./dist/
npm run preview  # Preview production build locally
npm test         # Vitest: unit tests (Node) and React island tests (jsdom) in tests/unit/
npm run test:e2e # astro build, then Playwright in local Chrome at 375/768/1440 for / and /en/ (tests/e2e/)
```

Tests: Vitest (`vitest.config.ts`, built on Astro's `getViteConfig`) and Playwright (`playwright.config.ts`, preview server on port 4329, `channel: 'chrome'`). `*.test.ts` run in Node (including `.astro` components via the Astro Container API), `*.test.tsx` in jsdom. Requires Node 22.12+. No linter is configured.

## Architecture

**Astro 5 + React 19 Islands** — Most content is static Astro components (zero client JS). Interactive parts use React "islands" hydrated via client directives (`client:load`, `client:visible`).

### Key Directories

- `src/pages/` — File-based routing: `index.astro` (homepage), `privacy.astro`, `terms.astro`, `404.astro`, `500.astro`; `src/pages/en/` mirrors them for English
- `src/layouts/Layout.astro` — Master layout with SEO meta (canonical, hreflang, Open Graph, JSON-LD), font preloads, cookie consent, scroll animation observer
- `src/components/` — Astro components (static sections)
- `src/components/islands/` — React components (interactive): `BetaSubscriptionButton.tsx`, `FAQList.tsx`, `FloatingFooter.tsx`
- `src/content/` — Astro Content Collections: `faq/all.json`, `features/all.json` (bilingual JSON data)
- `src/i18n/ui.ts` — Translation dictionary (uk/en); `src/i18n/utils.ts` — `getLangFromUrl`, `useTranslations`
- `src/services/api.ts` — API client for beta signup with retry logic
- `src/styles/global.css` — Tailwind v4 theme, custom utilities, animations

### Internationalization

Per-route i18n (Astro `i18n` config: `defaultLocale: "uk"`, `prefixDefaultLocale: false`):
- Ukrainian pages live in `src/pages/`, English pages in `src/pages/en/`; every page exists in both
- Section components read `Astro.currentLocale`, the 404 and 500 page components take a `lang` prop; both call `useTranslations(lang)` from `src/i18n/utils.ts` over `src/i18n/ui.ts`, and a key missing in `en` falls back to Ukrainian. The privacy and terms page components take a `lang` prop and hold their own text
- React islands keep their own uk/en dictionaries and a local `useLocale()` hook that reads `<html lang>` after hydration, so they render Ukrainian until hydrated; `FAQList` takes a `locale` prop from the page instead
- Content collections have bilingual fields: `question_uk`/`question_en`, etc.

### Styling

- **Tailwind CSS v4** via `@tailwindcss/vite` plugin (not PostCSS)
- Color theme defined with `@theme` in `src/styles/global.css` (primary: `#1C4FD8`, background-dark: `#0D0E10`, etc.)
- Font: **Mulish** (400, 600, 700, 800) with Latin & Cyrillic WOFF2 variants preloaded
- Scroll animations: `.animate-on-scroll` elements get `.is-visible` class via IntersectionObserver
- Custom classes: `.btn-gradient-border`, `.bg-gradient-light`, `.bg-gradient-dark`

### API

Beta signup endpoint: `POST https://api.statch.io/api/Service/signup-to-beta-test`
- Dev uses `/api-proxy` (local proxy), production uses the real URL
- Switched via `import.meta.env.DEV`

### Deployment

GitHub Actions (`.github/workflows/deploy.yml`): push to `main` → Astro build → GitHub Pages.

## Conventions

- **Astro components**: PascalCase `.astro` files with frontmatter (`---`) for imports/data fetching
- **React islands**: PascalCase `.tsx` in `src/components/islands/`, exported as named exports
- **Responsive**: Mobile-first with Tailwind breakpoints (`md:`, `lg:`, `xl:`)
- **Bilingual content**: Always provide both `uk` and `en` variants in data and translations
- **Images**: WebP for mobile, PNG for desktop; always set width/height to prevent layout shift
