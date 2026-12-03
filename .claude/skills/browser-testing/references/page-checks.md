# Page Checks

Snippets for `javascript_tool` (top-level `await` works; the last expression is the result). Run them after the page has loaded, per locale and width. The Playwright suite (`npm run test:e2e`) already asserts language, alternate links, the headline, console and network errors and overflow on load, and records missing image dimensions as a known defect; use these snippets for what you exercise by hand.

## Viewport (after every resize)

```js
({ innerWidth, innerHeight, dpr: devicePixelRatio })
```

## First-visit state

```js
localStorage.removeItem('statch_cookie_consent'); location.reload();
```

## Head facts

```js
({
  lang: document.documentElement.lang,
  title: document.title,
  canonical: document.querySelector('link[rel=canonical]')?.href,
  hreflang: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l => `${l.hreflang}=${l.href}`),
  description: document.querySelector('meta[name=description]')?.content,
})
```

## Structure

```js
({
  h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim()),
  outline: [...document.querySelectorAll('h1,h2,h3')].map(h => `${h.tagName} ${h.textContent.trim().slice(0, 50)}`),
  landmarks: ['header', 'main', 'footer', 'nav'].map(t => `${t}:${document.querySelectorAll(t).length}`),
  ids: [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.querySelector(h)),
})
```

`ids` lists in-page links whose target does not exist.

## Images and overflow

```js
({
  imagesWithoutSize: [...document.images].filter(i => !i.getAttribute('width') || !i.getAttribute('height')).map(i => i.getAttribute('src')),
  lazyAboveFold: [...document.images].filter(i => i.loading === 'lazy' && i.getBoundingClientRect().top < innerHeight).map(i => i.getAttribute('src')),
  horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
})
```

## Layout shift and LCP

```js
const read = type => new Promise(done => {
  const po = new PerformanceObserver(list => { done(list.getEntries()); po.disconnect(); });
  po.observe({ type, buffered: true });
  setTimeout(() => done([]), 500);
});
const shifts = await read('layout-shift');
const lcp = (await read('largest-contentful-paint')).at(-1);
({
  cls: shifts.filter(e => !e.hadRecentInput).reduce((sum, e) => sum + e.value, 0),
  lcp: lcp && { ms: Math.round(lcp.startTime), element: lcp.element?.outerHTML.slice(0, 120) },
})
```

Read LCP before interacting or scrolling; read CLS again after scrolling through the page. Local timings are not field data: judge the LCP *element* (§20: the hero H1 or phone, not the cookie banner), not its milliseconds.

## Island hydration

```js
[...document.querySelectorAll('astro-island')].map(i => ({
  component: i.getAttribute('component-export'),
  directive: i.getAttribute('client'),
  hydrated: !i.hasAttribute('ssr'),
}))
```

Astro removes the `ssr` attribute when an island hydrates. Read island text and test island controls only when `hydrated` is true.

## Keyboard

Tab through the page with `computer` `key` actions and after each step read the focused element:

```js
({ tag: document.activeElement?.tagName, name: document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent?.trim().slice(0, 40), outline: getComputedStyle(document.activeElement).outlineStyle })
```

## Signup stub (before any submit)

The beta-signup island posts to `https://api.statch.io` outside dev. Replace `fetch` for that call only and record every call:

```js
window.__realFetch ??= window.fetch;
window.__stubCalls = [];
window.__stubResponse = { status: 200, body: {} };
window.fetch = async (url, options) => {
  if (String(url).includes('signup-to-beta-test')) {
    window.__stubCalls.push({ url: String(url), body: options?.body });
    if (window.__stubResponse === 'network-error') throw new TypeError('Failed to fetch');
    return new Response(JSON.stringify(window.__stubResponse.body), { status: window.__stubResponse.status, headers: { 'Content-Type': 'application/json' } });
  }
  return window.__realFetch(url, options);
};
```

Set `window.__stubResponse` to the case under test. Use the status and body the backend actually returns for "already registered" (read the backend code; if unknown, log the stub as an assumption). A network error triggers the island's retries with backoff, so wait several seconds before reading the result. Every result is logged as "against a stub".

## Analytics guard (before testing "accept")

```js
window.__clarityLoaded = true;
```

The consent script skips loading Clarity when this flag is set. The flag lasts one page load, while the stored choice `accepted` makes every later load start Clarity: remove `statch_cookie_consent` before the next navigation. Log that the Clarity load was not exercised.
