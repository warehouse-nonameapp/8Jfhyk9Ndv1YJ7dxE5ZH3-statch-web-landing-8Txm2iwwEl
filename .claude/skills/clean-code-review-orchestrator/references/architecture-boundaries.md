# Architecture & Boundaries for a Static Astro Site

Clean Architecture's core idea, that dependencies point toward policy and away from details, applied to a static landing page with React islands. The rings are smaller here; the rule is the same.

## 1. The layers of this site

| Layer | Lives in | May depend on | Must not depend on |
|---|---|---|---|
| **Content and data** | `src/i18n/ui.ts`, `src/content/` (collections and schema), build-time data modules, fixtures | nothing but types | components, the DOM, `window`, network calls at runtime |
| **Pure logic** | `src/utils/`, formatting (money, typography pass), `src/i18n/utils.ts` | content types | components, the DOM, `import.meta.env` when it can be passed in |
| **Gateways** | `src/services/` (the signup client), build-time fetchers | pure logic | components; UI copy |
| **Presentation** | `src/components/*.astro`, `src/layouts/`, `src/pages/` | everything above, the DS kit | ad-hoc `fetch`, `localStorage` or analytics calls (those belong to an island or a gateway) |
| **Islands** | `src/components/islands/*.tsx` | gateways, pure logic, the DS kit | other islands' internals; copies of the site dictionary |
| **DS kit** | `src/components/ds/` (built separately by `npm run build:ds`, consumed through `.design-sync`) | its own files, `theme.css` tokens | anything else in `src/`: it is a library |

## 2. The dependency rules

- **Inward only.** Content and pure logic know nothing about components; components know nothing about how gateways talk to the network.
- **One source per fact.** A string lives once per locale (today the islands each carry a second dictionary, which drifts from `ui.ts`: the beta-modal copy already differs); a price comes from one build-time source; a token is defined once in `theme.css`.
- **Islands are leaves.** An island receives what it needs (strings for its locale, configuration) and owns its own browser APIs. Passing localized strings as props from the Astro parent keeps the dictionary on the server and removes the hydration flash of the wrong language.
- **The DS kit is a library.** It must not import from `src/components/` outside `ds/`, from `src/i18n/` or from `src/services/`. Site code imports the kit through its public barrel (`src/components/ds/index.ts`).
- **Build time vs runtime.** Anything that can be computed at build time (prices, the `/help` FAQ, formatted strings) is, and fails the build on error. Runtime code is limited to interaction.
- **Configuration is injected at the boundary.** Reading `import.meta.env` deep inside a module ties it to Vite and makes it untestable with plain Node; read it once at the edge and pass values in.

## 3. Screaming architecture

Group by page section or capability (`hero`, `pricing`, `faq`, `help`) when sections grow beyond one file; keep generic building blocks in the DS kit. A folder named after a technology (`utils2`, `helpers`) hides what the code is for.

## 4. Component principles (small scale)

- **No cycles** between modules or components.
- **Common closure**: files that change together (a section's component, its island, its strings, its checks) sit together.
- **Stable abstractions**: the DS kit's components are depended on by the site and by `.design-sync`; changing their props is a breaking change for both.

## 5. Checklist

- [ ] Presentation calling `fetch`, `localStorage` or analytics directly (P2: belongs to a gateway or island).
- [ ] An island importing another island's internals or a page (P2).
- [ ] The DS kit importing site code (P1: breaks the library build and design-sync).
- [ ] A second copy of strings, prices or tokens (P2; P1 when the copies already disagree on the page).
- [ ] `import.meta.env` or `window` read at module load in logic that could take parameters (P2: untestable, couples to Vite).
- [ ] Runtime work that could be build-time work (P2), or a build-time source that falls back silently instead of failing the build (P1).
