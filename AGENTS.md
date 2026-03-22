# Instructions for AI (Cursor / agents)

Project: React + TypeScript, FSD, Vite. Goal: clean, simple, maintainable code.

## Summary

- **Code**: clean, no unnecessary complexity, no comments, no dead code. SOLID, KISS, clean architecture (FSD). **Arrow functions** as the default for defined functions — see **`arrow-functions.mdc`**.
- **English only in the project**: README, docs, rules, commit messages, code — everything you write in the project must be in English. No Russian or other languages in repo content. User-facing app text goes through i18n.
- **Dependencies**: minimal set of libraries; add new ones only when necessary. Versions: up-to-date and compatible.
- **Complexity**: consider Big-O and optimize bottlenecks; do not over-engineer for theoretical optimality.
- **Performance**: design for **less work** — minimal state, no derived state in state, clear update boundaries, algorithms and data structures before React tricks — see **`performant-code.mdc`**. **Render smoothness**: FPS and frame budget — **`render-performance.mdc`** (pairs with **`frontend.mdc`** / **`complexity.mdc`** — measure, avoid jank, no blind memoization). Hook-level checklist: **`react-hooks-performance.mdc`**.
- **Frontend**: FSD (see layer placement questions below), **valibot** for validation, explicit error handling (try/catch), sensible optimization (memoization when needed). Component files: **kebab-case** (`user-card.tsx`); component name **PascalCase** (`UserCard`); align imports/exports with the bundler. **Slice folders** under **`pages/`**, **`widgets/`**, **`entities/`** (and **`features/`** when a slice exists): **kebab-case** only (`not-found`, `error-interception`); no **`notFound`** / **`errorInterception`**. **Inside each slice**: `ui/<kebab>/<kebab>.tsx` and matching **`model/schemas/<kebab>.schema.ts`** (often same stem as the slice); constants in **`model/constants.ts`** (**.tsx** only if JSX); no PascalCase under `ui/`; case-only renames on macOS: two-step `git mv`. **`src/pages/`**: **`PageNameProps`** includes **`& AllHTMLAttributes<HTMLElement>`** (use **`Omit<…, key>`** when a framework prop collides with an HTML attribute, e.g. **`data`** on not-found); forward **`…html`** to a root **`div`**, strip framework-only props — see `frontend.mdc`. **Component props**: valibot + **`ComponentNameProps`** for `src/pages/`, `src/widgets/`, `src/entities/`, `src/features/`, `src/shared/ui/`, and **`src/app/`** layouts/providers ( **`app`** co-located **`*.schema.ts`**, no **`model/`**). In `pages/widgets/entities/features`, schemas live in **`model/schemas/*.schema.ts`**; optional **`model/constants.ts`**, **`model/store.ts`**, and other **`model/*.ts`** at the **`model/`** root; **entities/features** server calls use **`api/requests/<operation>.ts`**, mandatory **`api/requests/index.ts`** with **`export const requests = { … }`** (**`requests.getUsers()`**-style), and TanStack hooks **`api/use-<operation>.ts`** (default for UI) — see **`api-contracts.mdc`**; no **`model/index.ts`**; the slice **root `index.ts`** uses section markers **`/* model */`**, optional **`/* api */`**, then **`/* ui */`**: re-export **`./model/schemas/…`**, **`./model/*.ts`**, then **`./api/requests`** / **`./api/use-…`** when present, then **`./ui/…`** (FSD public API — one **`@/layer/slice`** for outsiders). See **`frontend.mdc`** and **`slice-model-structure.mdc`**. **`.tsx`** under **`ui/<stem>/`** and **`api/`** modules import types, valibot schemas, slice constants, and slice hooks from **`@/layer/slice-name`**, **not** from **`@/layer/slice-name/model/…`** or deep relative paths; **`api/use-<operation>.ts`** keeps **`./requests`** relative within **`api/`** — see `frontend.mdc` and `api-contracts.mdc`. In **`src/app/`** (layouts, providers) and **`shared/ui`**, co-locate **`*.schema.ts`** with the **`.tsx`** — **no `model/`** folder in **`app/`**. **`index.ts`** barrels are **relative-only**, no **`@/`**. Schema exports valibot + **`ComponentNameProps`** (`custom<FrameworkProps>(() => true)` when router/framework props clash with **`object({})`**); **`FC<…>`** uses those types — see `frontend.mdc`.
- **Translations**: **`app/providers/i18n-provider/`** — **`i18n-bootstrap.ts`** (**`createInstance`**, glob + **`deepMerge`**, merged tree under i18next’s default **`translation`** namespace), **`i18n-provider.tsx`**, **`i18n-provider.schema.ts`**. In UI: **one** **`useTranslation()`** per component; keys as **dot paths** (**`t("navigation.header.home")`**, **`t(\`${pageKey}.seo.title\`)`**) matching nested JSON: **`pages|widgets|features|entities/*/model/locales/*.json`**, **`shared/assets/locales/*.json`**, **`app/locales/*.json`** — **`fsd-i18n.mdc`**. Do not use raw **`i18n.t`** in feature/page/widget UI; do not put i18n bootstrap in **`shared/lib`**.
- **Size**: minimal project size — bundle, dependency count, code and asset volume.
- **Design**: think through solutions so they are maintainable by the team and do not cause integration issues later.
- **Style**: human-style code — as a developer on the team would write it, not template “AI-style”.
- **Components**: small, readable; logic in hooks; UI from **`@/shared/ui`** (named imports); split **`entities`** / **`features`** / **`widgets`** by FSD; generic hooks in **`shared/lib`** — see **`component-structure.mdc`** for **body order** and **size** (~100–150 lines typical, **>300** decompose). **`src/shared/lib/`**: each implementation module gets a colocated **`*.test.ts`** (Jest) — see **`shared-lib-tests.mdc`**.
- **Workflow**: run `pnpm run format` when you want consistent formatting (e.g. before commit); not a mandatory end step for every assistant turn — see **`workflow.mdc`**.

## Project rules

Detailed rules live in **`.cursor/rules/`** (`.mdc` files):

- `core-standards.mdc` — clean code, architecture, SOLID, KISS, inline `import { type … }` for type-only imports
- `arrow-functions.mdc` — prefer **`const fn = () => …`** over **`function`** for exports, helpers, and components
- `dependencies.mdc` — dependencies and versions
- `complexity.mdc` — algorithm complexity and optimality
- `common-developer-mistakes.mdc` — frequent mistakes: responsibility, effects, state, props stability, errors, races, duplication, readability
- `performant-code.mdc` — performance-first architecture: less work, state, renders, allocations, context, lists, network; algorithms before memo hooks; measure first
- `render-performance.mdc` — smooth UI, frame budget, React/CSS habits that help FPS; no cargo-cult optimization
- `react-hooks-performance.mdc` — hooks in components and custom hooks: state, memo/useMemo/useCallback, lists, effects, TanStack Query; measure first
- `component-structure.mdc` — order inside components (state/refs → derived → handlers → effects → branches → return); hooks and FSD; `@/shared/ui` named imports; ~100–150 lines guideline, >300 decompose
- `minimal-size.mdc` — minimal project size (bundle, dependencies, code)
- `design-maintainability.mdc` — designing solutions, maintainability, feature integration
- `human-code.mdc` — human-style code, not AI-generated
- `workflow.mdc` — optional `pnpm run format` when useful; not tied to reply format
- `frontend.mdc` — FSD, valibot, `component-name.schema.ts` + `ComponentNameProps`, errors, optimization, React file naming (for `src/pages`, `src/widgets`, `src/entities`, `src/features`, `src/shared/ui`)
- `new-component.mdc` — blueprint for new components in `src/shared/ui` (Example: `section`)
- `slice-component.mdc` — blueprint for slice UI in `pages` / `widgets` / `entities` / `features` (Example layout: `home`)
- `valibot-react-props.mdc` — Valibot `looseObject`; prefer `PropsWithChildren`, add `AllHTMLAttributes` only when DOM props (`className`, etc.) are part of the contract and forwarded; `custom(() => true)` for framework props; framework vs DOM collisions
- `slice-model-structure.mdc` — `model/` layout, `index.ts` re-exports; state: **prefer** `entities/` + `features/`, then `shared/model` for global/cross-cutting; **`model/store.ts`** + **`api/`** + domain TanStack **not** in `app/` / `widgets/` / `pages/`; `pages/` compose without `model/store` / `api/`
- `api-contracts.mdc` — entities/features: valibot DTOs, `api/requests/` + mandatory `requests` object in `index.ts`, TanStack hooks in `api/use-<operation>.ts`, **`REQUEST_KEYS`**: factories only, inline tuple literals, **`() => […] as const`** when there are no parameters; **single validation** in request fn (`parse` on input + response), hook uses typed params; **`api/`** imports schemas from `@/layer/slice` barrel
- `solid-di.mdc` — SOLID, dependency inversion, low coupling, replaceable modules (props/context/factories)
- `readability-formatting.mdc` — human-readable formatting: semantic empty lines, line breaks, and wrapping rules
- `import-order.mdc` — styles → npm → **`@/shared/lib` / `models` / `config`** → **FSD `@/`** (incl. **`@/app/router`**) → **co-located relative** (`./\*.schema`, etc.) → **API (`@/shared/api`, slice `./requests`)** → assets; see file for section numbers
- `fsd.mdc` — FSD layer placement: list of questions (app → pages → widgets → features → entities → shared)
- `fsd-i18n.mdc` — slice-owned locale files, `app` **`I18nProvider`**, no monolithic `locales` dump; **kebab-case** top-level JSON keys (`"example-user"`, not `"exampleUser"`)
- `scss.mdc` — BEM + nesting policy (**`max-nesting-depth`**, **`&`**-first nesting, no deep `.a { .b { .c {} } }` for specificity); **`stylelint.config.cjs`** must stay aligned; `@use`, mixins, tokens
- `shared-lib-tests.mdc` — colocated Jest tests for `src/shared/lib` (`<stem>.test.ts` next to `<stem>.ts`)

### FSD: where to put code (questions in order)

1. App? — app init, routing, providers, global styles, app-wide config.
2. Pages? — full page/screen for one route.
3. Widgets? — large self-contained UI block used on multiple pages or one of several such blocks on a page.
4. Features? — user action with business value, reused (form, action button, flow).
5. Entities? — business entity (model, entity representation).
6. Shared? — not business-bound: utils, UI kit, API client, config, i18n.

First “yes” → that layer. Imports only downward along the hierarchy.

Follow these rules when changing code or proposing dependencies.
