---
name: browser-testing
description: This skill should be used when the user asks to "test it in the browser", "check the page in Chrome", "do a browser pass", "verify the landing at mobile/tablet/desktop widths", "check both locales", "run the browser QA", "audit the landing page", or when acting as a browser tester that serves a fresh build of the Statch landing, drives it in Chrome, exercises the specified sections and acceptance criteria, and produces a fixable QA audit report.
version: 0.1.0
model: sonnet
---

# Browser Testing (Statch landing)

Serve a fresh production build of the landing locally, drive it in Chrome at the target widths in uk and en, exercise the sections and acceptance criteria a spec defines, and produce a **fixable QA audit**: findings ranked by severity, each with a repro, screenshot evidence and the owning source files.

A clean build is not a working page. The build never hydrates an island, lays out a section at 375 px, moves focus, or shows the console; the browser finds what the build cannot: a section missing on `/en/`, uk text flashing on the English page before hydration, a sticky header covering an anchor target, a button that renders but never hydrates, an image without dimensions shifting the layout. Every claim in the report comes from something observed in the browser.

## When to use

After an implementation lands and before calling a slice done, and for full-page audits. The `browser-tester` agent drives; `browser-tester-analyst` judges and writes the report. This skill holds the shared discipline and format.

## The driving discipline: read-act-read

The common failure is acting on a stale picture of the page. Details and the failures it prevents: `references/browser-discipline.md`.

1. **Read before you act.** `read_page` (filter `interactive` for controls) or `find` immediately before an action; act on the element's `ref`, not on coordinates guessed from a screenshot.
2. **Act** on that ref.
3. **Read again** before deciding it worked: the accessibility tree, `aria-expanded`, the focused element, the URL hash. A screenshot can look right while the state is wrong.
4. **If nothing changed, start again at step 1**, after checking the island has hydrated. Do not retry the same coordinates with offsets.
5. **Screenshots are evidence for paint and layout.** Use them for "what does it look like", never for "did my action work". For layout claims a screenshot is the only reliable evidence: the accessibility tree does not show overlap, clipping or overflow.

## Environment

- **Fresh build, preview server.** `rm -rf dist && npm run build` (check the page count), then `npm run preview` in the background; read the URL it prints and stop it when done. The dev server differs (`import.meta.env.DEV` switches the signup endpoint to an unconfigured `/api-proxy`), so it is not evidence about the build.
- **Widths.** 375 (mobile), 768 (`md`), 1024 (`lg`, where the two-column hero of WEB-27 starts), 1440 (design width), plus 320 for reflow. After `resize_window`, confirm `window.innerWidth` with `javascript_tool`: the window is not the viewport.
- **Locales.** `/` (uk) and `/en/` for every check. Island text is set after hydration from `<html lang>`, so read it only after the island has hydrated.
- **First-visit state.** Clear `localStorage` for the origin before a first-visit check; the cookie choice is stored under `statch_cookie_consent`, and a stored choice hides the banner.
- **Consent and analytics.** Decline by default. Accepting loads Microsoft Clarity for the production project; when "accept" is under test, run `window.__clarityLoaded = true` first so the loader is skipped, and log that the Clarity load itself was not exercised.
- **Signup never reaches production.** Outside dev the beta-signup island posts to `https://api.statch.io`. Before any submit, stub `fetch` in the page (`references/page-checks.md`) to return the response under test, and log that the outcome came from a stub. Use a reserved address such as `qa@example.com`.
- **Screenshots and logs** go to `.claude/skills/browser-testing/tmp/<run-id>/` (gitignored by this skill's `.gitignore`). `computer` with `save_to_disk: true` returns a path; copy that file into the run folder as `NN_<locale>_<width>_<step>.png`.
- **The automated suite first.** `npm run test:e2e` (stop your own preview first; it needs port 4329) rebuilds and runs Playwright in Chrome at 375, 768 and 1440 for `/` and `/en/`: language and alternate links, rendered dictionary strings, console and network errors, horizontal overflow, and the media items the Chrome tools cannot set (JavaScript off, reduced motion, forced colours, print). It blocks the production API and Clarity and saves a full-page screenshot per test under `test-results/`. Known defects are recorded there with `test.fail`. Log its totals; do not redo its checks by hand.

## Manual page checks (what the suite does not assert)

Snippets in `references/page-checks.md`:

- console errors while you interact (the suite only loads and scrolls);
- a logical heading order and landmarks (`header`, `main`, `footer`);
- the LCP element is the hero H1 or phone, not the cookie banner (§20 QA checklist);
- layout shift after load and while scrolling, measured several times: it depends on hydration timing, so one reading proves little, and a shift that reproduces is a finding with its source element;
- no horizontal overflow at 320 px and at 200 % zoom;
- keyboard: every control reachable, visible focus, Esc closes overlays, focus returns;
- the uk and en versions show the same sections in the same order.

The §20 QA checklist of `LANDING-STRUCTURE.md` (app repo) is the acceptance bar; the suite covers its media items, the browser pass judges the rest.

## Ground the environment before believing a finding

Rule out the confounds in `references/browser-traps.md` first: window vs viewport width, hydration not finished, stored consent, a stale `dist/`, the dev server, a stub left in place, a screenshot taken mid-animation (reveals run for up to 2 s, WEB-01).

## Workflow

1. **Read the target**: sections, states, ACs, and how each is built (static or island, string source per locale).
2. **Run `npm run test:e2e`** and log the totals.
3. **Serve a fresh build** and open a fresh tab.
4. **Per locale and width**: confirm the viewport, run the manual checks, drive each AC with read-act-read, save numbered screenshots.
5. **Capture each deviation** with steps, observed vs expected, evidence and the confounds checked.
6. **Write the report** (`assets/qa-audit-template.md`) where the caller says, ranked by severity.
7. **State the boundary.**

## The report

One markdown audit from `assets/qa-audit-template.md`. Severity:

- **BLOCKER**: breaks a stated invariant or makes the page unusable or unshippable (a false claim, a personal name, a broken CTA, a section missing in one locale, production data sent from the page).
- **HIGH**: spec-mandated behaviour missing or materially wrong, visible to every visitor at a target width.
- **MEDIUM**: a real defect with narrower impact or a workaround.
- **LOW**: polish or consistency.

Each finding is fixable from the report alone: severity, section and AC, locale and width, repro, observed vs expected, evidence, owning files.

## Honesty rules

- Report only what the browser showed; never infer a pass from the code.
- "Already correct" needs a re-read or screenshot behind it.
- Name the confounds ruled out.
- A control that does nothing is a defect only if read-act-read works on other controls of the same page and the island is hydrated.
- Always state the boundary: local preview, Chrome only, not GitHub Pages (its 404 handling, the `/beta-test` redirect page, caching), not Safari or Firefox.

## Additional resources

- **`references/browser-discipline.md`**: read-act-read in full, with the failures it prevents.
- **`references/browser-traps.md`**: the environment confounds and how to rule each out.
- **`references/page-checks.md`**: JavaScript snippets for the page checks, the `fetch` stub and the consent reset.
- **`assets/qa-audit-template.md`**: the report skeleton.
