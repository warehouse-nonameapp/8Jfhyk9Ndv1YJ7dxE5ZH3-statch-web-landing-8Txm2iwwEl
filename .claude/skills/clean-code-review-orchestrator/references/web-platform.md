# Web Platform Review Standards (Astro + React islands, static hosting)

## 1. Astro and islands

- **Static by default.** Content renders as HTML; an island exists only where interaction needs JavaScript. Every new island justifies its bytes against the JS budget (WEB-24: framework JS on `/` = 0 kB or the FAQ island only).
- **Directive choice.** `client:load` only for what must work at first paint; `client:visible` or `client:idle` otherwise; no directive means static HTML that never responds. A React component used without a directive that has event handlers is a P1 bug.
- **Hydration correctness.** No `window`, `document`, `localStorage`, `Math.random()` or `Date.now()` during render; read them in effects. An island that renders one locale on the server and switches after hydration causes a visible flash and a layout shift; pass the locale's strings as props instead.
- **No client router.** Astro `<ClientRouter />` and view transitions are not used at launch (§20).

## 2. React 19

- Effects clean up listeners and timers; no state updates after unmount.
- State lives where it is used; derived values are computed, not stored.
- Lists have stable keys; no index keys on lists that reorder.
- No `dangerouslySetInnerHTML` with anything not authored in the repo.

## 3. Accessibility semantics (WCAG 2.2 AA)

Visual accessibility (contrast, target size, focus visibility) is reviewed by `code-review-ui-designer`; this reviewer owns semantics and behaviour:

- One `h1` per page, a logical heading order, landmarks (`header`, `nav`, `main`, `footer`).
- Native elements first: a `button` for actions, an `a` with `href` for navigation; no clickable `div`.
- Disclosure and dialogs: `aria-expanded` / `aria-controls`; modal focus moves in, is trapped, Esc closes, focus returns; the rest of the page is `inert` (WEB-05, WEB-16).
- Every control has an accessible name; decorative images have `alt=""` or `aria-hidden`; meaningful images have real alt text in the page's language.
- Live updates (form errors, search status) use `aria-live` or are announced with the field.
- `lang` on `<html>` matches the route; inline foreign-language fragments carry their own `lang`.

## 4. SEO and i18n metadata

- Per route: unique `<title>` and meta description in the route's language, canonical URL, `hreflang` uk / en / `x-default` pairs that point at each other (`src/layouts/Layout.astro`).
- Open Graph and Twitter tags per locale; `og:image` absolute.
- Structured data (`SoftwareApplication`) only states what is true (price, platforms) and matches the page.
- Sitemap from `@astrojs/sitemap` includes both locales; `robots.txt` matches.
- Every route exists in both locales or has an explicit decision not to (e.g. `/checkbox` uk only, §1).

## 5. Performance

- **LCP**: the hero H1 or phone; never animated, never lazy, `fetchpriority="high"` on the hero image (WEB-03, WEB-20). Elements that start at opacity 0 cannot be the LCP element.
- **CLS**: `width` and `height` on every image (`CLAUDE.md`); reserved boxes for swaps (WEB-08, WEB-12); fonts with `font-display` and preloads only for above-the-fold weights (WEB-21).
- **INP**: no long tasks in handlers; heavy libraries (confetti, animation runtimes) justify their weight or go.
- Below-the-fold images `loading="lazy" decoding="async"`; sections may use `content-visibility: auto`.
- Motion only under `prefers-reduced-motion: no-preference`; nothing loops forever (WCAG 2.2.2).

## 6. Security and privacy

- **Consent before analytics.** Clarity (or any tracker) loads only after an explicit accept; decline is as prominent as accept (D8, WEB-17); form inputs masked in session recording.
- **No personal data in URLs** or logs; the signup email goes in a POST body only; `console` output carries no personal data.
- **Third-party scripts** only from the documented providers; no new tag without an owner decision and a privacy-policy entry.
- **XSS**: `set:html` and `dangerouslySetInnerHTML` only with repo-authored content (e.g. JSON-LD built from constants).
- **Fetch hygiene**: `credentials: "omit"` for the cross-origin signup; errors handled without exposing server messages verbatim; retries only for transient failures, with backoff and a cap.
- **Links**: `target="_blank"` with `rel="noopener noreferrer"`; store links and the `/get` smart link point where the spec says.

## 7. Static hosting (GitHub Pages)

- No server: no headers config, no server redirects; Astro `redirects` emit meta-refresh pages; `404.html` handles unknown paths for both locales.
- `CNAME` and `.well-known/` files are served from `public/`; changing them changes the domain's behaviour.
- `base: '/'` and absolute URLs built from `site: 'https://statch.io'`; no hardcoded preview or localhost URLs in built output.
