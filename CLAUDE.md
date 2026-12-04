# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Landing page for **Statch**, a mobile inventory/sales tracking app. Astro 5 static site with React 19 islands, Tailwind v4. Ukrainian (default) and English. Deployed to GitHub Pages at https://statch.io. The directory also contains a React design-system kit that is built separately from the site.

## Commands

```bash
npm run dev       # Dev server at http://localhost:4321
npm run build     # Site build to ./dist/
npm run preview   # Preview the site build
npm run build:ds  # Design-system kit to ./dist-ds/ (also type-checks the kit)
npm test          # Vitest: unit tests (Node) and React island tests (jsdom) in tests/unit/
npm run test:e2e  # astro build, then Playwright in local Chrome at 375/768/1440 for / and /en/ (tests/e2e/)
```

Tests: Vitest (`vitest.config.ts`, built on Astro's `getViteConfig`) and Playwright (`playwright.config.ts`, preview server on port 4329, `channel: 'chrome'`). `*.test.ts` run in Node (including `.astro` components via the Astro Container API), `*.test.tsx` in jsdom. Requires Node 22.12+. No linter is configured.

No test runner or linter is configured.

## Site architecture

- **Routing and language**: the URL decides the language. `src/pages/*.astro` is Ukrainian, `src/pages/en/*.astro` is English; add or change pages in both. Components read `Astro.currentLocale`. Privacy, terms and error pages are thin wrappers around `src/components/pages/*Page.astro`, which take a `lang` prop; legal copy is inline in those components.
- **Composition**: pages assemble sections inside `src/layouts/Layout.astro` (SEO/hreflang metadata, font preloads, `CookieConsent`, the `.animate-on-scroll` IntersectionObserver and global animations).
- **Content**: `src/content/{faq,features}/all.json`, read with `getEntry`, with `*_uk` / `*_en` fields; schema in `src/content/config.ts`.
- **Islands**: `src/components/islands/`, named exports, hydrated with `client:load` or `client:visible`. They detect language from `document.documentElement.lang` after mount, so they render Ukrainian until hydrated; `FAQList` takes a `locale` prop from the page instead.

### Where copy lives

- Astro components: `src/i18n/ui.ts` through `useTranslations(lang)` from `src/i18n/utils.ts`.
- `BetaSubscriptionButton.tsx` has its own `translationsMap`; editing `ui.ts` does not change it.
- Page titles and OG descriptions are props passed to `Layout` in each page file.

`CoreFeatures.astro` (with `BetaTestBanner.astro`) is not used by any page.

## Design-system kit (`src/components/ds/`)

React components published to a Claude Design artifact; the live site does not import them. Read `.design-sync/NOTES.md` before changing or re-syncing, and keep `.design-sync/conventions.md` and the previews in `.design-sync/previews/` in step.

- `src/styles/theme.css` holds the `@theme` tokens for **both** site and kit: a token change changes the live site.
- `global.css` excludes the kit with `@source not "../components/ds"`. `ds.css` safelists utilities with `@source inline(...)`; keep that list in step with the conventions doc.
- Export new components from `ds/index.ts`; each prop type and component carries JSDoc, which feeds the generated docs.

## Styling

- Tailwind v4 through `@tailwindcss/vite`.
- Mulish 400/600/700/800, latin and Cyrillic WOFF2 in `public/fonts/`.
- Mobile-first with `md:`, `lg:`, `xl:` breakpoints.
- WebP images for mobile, PNG for desktop; set width and height.

## API

Beta signup: `POST /api/Service/signup-to-beta-test` (`src/services/api.ts`), base `https://api.statch.io` in production and `/api-proxy` in dev. `astro.config.mjs` defines no proxy for `/api-proxy`, so signup does not reach the API from the dev server.

## Deployment

`.github/workflows/deploy.yml`: push to `main` builds and deploys to GitHub Pages. `public/CNAME` and `public/.well-known/assetlinks.json` must keep shipping.
