# Browser Environment Traps

Confounds that produce false findings or invalidate a pass. Rule them out before trusting an observation.

## Window size is not viewport width

`resize_window` sets the window; scrollbars, the browser's own chrome and zoom change the viewport. A "broken at 768 px" finding taken at a real `innerWidth` of 753 is a finding about the wrong breakpoint. Confirm `window.innerWidth` after every resize and record it.

## Hydration not finished

Island text and behaviour exist only after hydration. Islands read `<html lang>` after hydration and start in Ukrainian, so `/en/` can show Ukrainian island text for a moment: a screenshot taken then is not evidence of a missing translation unless the text persists after the island reports hydrated. `client:visible` islands hydrate only when scrolled into view.

## Stored state

- A stored cookie choice (`statch_cookie_consent` in `localStorage`) hides the banner: "banner missing" is usually stored state. Reset before first-visit checks.
- A stub of `fetch` or the analytics guard stays until reload; note when each was set and reload before checks that need the real page.

## Stale or wrong build

- A `dist/` from an earlier tree, or a preview server started before the latest build, serves old output. Rebuild with `rm -rf dist`, restart the preview, and compare the build's page count with the routes.
- The dev server is not the build: the signup endpoint differs, pages render on demand, and some errors only appear in one of them. Verify on `npm run preview`.
- Asset names are hashed, so browser caching rarely lies; a reused tab can still hold an old document. Open a fresh tab per pass.

## The production backend is reachable

Outside dev the signup island posts to the production API. An unstubbed submit sends a real record. Stub first (`references/page-checks.md`); if a real request was sent by mistake, log it plainly with the time and payload so the owner can remove it.

## Analytics

Accepting cookies loads Microsoft Clarity for the production project and records the session. Decline by default; use the guard when "accept" is under test.

## Not GitHub Pages

A local preview does not reproduce the host: GitHub Pages serves `404.html` for unknown paths, Astro's `redirects` become meta-refresh pages (e.g. `/beta-test`), trailing-slash and caching behaviour differ, and `CNAME` only matters there. Findings about those need the deployed site and are out of scope unless the caller provides it.

## Fonts and glyphs

Mulish is self-hosted from `public/fonts/` with Latin and Cyrillic subsets only. A glyph outside them («₴», «→», WEB-21) falls back to another font; a screenshot showing a mismatched glyph is real, not a rendering glitch, but confirm with `zoom` before reporting.

## Build output warnings

`npm run build` prints a Node `DEP0205` deprecation warning from a dependency on this Node version; it is not a page defect.
