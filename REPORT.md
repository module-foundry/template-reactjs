# Modernization report

**Status — COMPLETE for the local Definition of Done.** The starter runs in a fresh, offline frozen install with stable native TypeScript 7. Web, Telegram and VK have separate adapters. Auth only becomes authenticated after the validated backend response. Production Web starts as guest without API configuration. Live Telegram/VK, backend cookies, WebViews, CI runners and hosting are separate acceptance steps.

## Versions and dependency audit

Registry stable tags, declared engines and peers were checked on 2026-12-11. All retained direct packages use their reported latest compatible stable version. The project accepts `>=26.15.0 <27`. The version file, CI and container use Node 26.15.0. The installed default shell had Node 24.21.0. All checks used the already available 26.15.0 with pnpm 12.28.0. [Node security release](https://nodejs.org/en/blog/release/v26.15.0/) · [TypeScript 7 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)

| Package or group                          | Baseline                              | Final                       |
| ----------------------------------------- | ------------------------------------- | --------------------------- |
| Node / pnpm                               | Node constraint ≥24.12, pnpm unpinned | 26.15.0 / 12.28.0 pinned    |
| TypeScript / Node types                   | 5.9.3 / 25.5.0                        | 7.0.2 / 26.6.12             |
| React / React DOM                         | 19.2.4 / 19.2.4                       | 19.3.1 / 19.3.1             |
| React / React DOM types                   | 19.2.14 / 19.2.3                      | 19.3.3 / 19.3.0             |
| Vite / React plugin                       | 8.0.1 / 6.0.1                         | 8.4.2 / 6.3.1               |
| TanStack Router / Router devtools / Query | 1.168.1 / 1.166.10 / 5.91.3           | 1.171.0 / 1.167.5 / 5.108.7 |
| Zustand / Valibot / clsx                  | 5.0.12 / 1.3.1 / 2.1.1                | 5.1.0 / 1.6.0 / 2.1.1       |
| i18next / React binding                   | 25.9.0 / 16.5.8                       | 27.2.11 / 18.0.3            |
| Steiger / FSD plugin                      | 0.5.11 / 0.5.7                        | 0.10.0 / 0.8.2              |
| Stylelint / SCSS config / order           | 17.5.0 / 17.0.0 / 8.1.1               | 18.2.0 / 18.0.0 / 9.0.0     |
| Husky / lint-staged / commitlint          | 9.1.7 / 16.4.0 / 20.5.0               | 9.1.7 / 17.7.0 / 21.3.0     |

**Added.** `@tma.js/bridge@2.3.3` and `@vkontakte/vk-bridge@3.1.0` for lazy SDK calls. `date-fns@4.4.0` parses the session's ISO expiry. `orval@8.52.0` generates Fetch operations and wire schemas. `oxlint@1.97.0` and `oxlint-tsgolint@7.0.2009` provide type-aware linting. `oxfmt@0.82.0` formats the required file types. `sass-embedded@1.109.0` provides the only direct Sass compiler. `vitest@5.1.2` runs the Node unit suite. [Oxlint type-aware configuration](https://oxc.rs/docs/guide/usage/linter/type-aware)

**Removed.**

- `ky` gave way to the generated Fetch client and a single controlled transport. The unused client was the only Ky consumer.
- `i18next-browser-languagedetector` gave way to explicit locale precedence. `sass` and `prettier` gave way to Sass Embedded and Oxfmt.
- `jest`, `ts-jest`, `jest-environment-jsdom`, `@types/jest`, and `@testing-library/{jest-dom,react,user-event}` were retired together. The original UI prop-wrapper, unused UUID helper and QueryClient factory tests covered demo or library mechanics that were removed. The replacement suite tests the actual boundaries, including paired request/response validation and one shared session cache.
- `eslint`, `@eslint/js`, `globals`, `typescript-eslint`, `@typescript-eslint/{eslint-plugin,parser}`, `eslint-config-prettier`, `eslint-import-resolver-typescript`, `eslint-plugin-{import,jsx-a11y,react,react-hooks,react-refresh,unused-imports}`, and `@tanstack/eslint-plugin-query` were retired. TanStack documents an alpha Oxlint JS bridge but its current plugin still requires the ESLint peer and TypeScript ESLint utilities. Query-specific key/exhaustive-deps, no-rest and client-lifecycle rules therefore have no dedicated replacement. The shared composition root, Query tests and review cover the current application paths. [TanStack lint integration](https://tanstack.com/query/latest/docs/eslint/eslint-plugin-query#oxlint)
- `lightningcss`, `terser`, `browserslist`, `browserslist-to-esbuild`, and `vite-plugin-minify` were replaced by Vite's integrated targets and minifiers. `sharp`, `svgo`, `vite-imagetools`, `vite-plugin-image-optimizer` and `vite-plugin-svgr` had no retained image use case. `vite-plugin-compression2` and `vite-bundle-analyzer` were replaced by host compression and the manifest-based build report. `gh-pages` and its publishing script were removed. There was no tracked Pages workflow or independent CI pipeline at baseline. The repository now has build-quality and dependency-audit jobs.

## Actual checks

Both locks were installed from an empty dependency tree in a temporary source copy with `--frozen-lockfile --offline`. Strict peers passed for both. The final baseline and check logs are local to this verification session.

| Check                                                         | Result                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline install                                              | Exit 1. Linked dependencies but pnpm rejected unreviewed native scripts.                                                                                                                                                                                             |
| Baseline tsc, ESLint, Stylelint, Jest, Vite build             | Exit 0 each. Jest passed 9 tests.                                                                                                                                                                                                                                    |
| Baseline Steiger                                              | Original command exit 1 due to macOS watcher `EMFILE`. Polling rerun exit 0 under old settings. Current recommended rules flagged two segment-purpose issues before migration.                                                                                       |
| Frozen app install / isolated tool install / both peer checks | Exit 0 for each. No application compiler fallback.                                                                                                                                                                                                                   |
| `pnpm exec tsc --version` / `pnpm typecheck`                  | Exit 0. TS 7.0.2, with app, generated API, tests and TS tool configs in its project.                                                                                                                                                                                 |
| TS7 language server                                           | `tsc --lsp --stdio` initialized and returned an actual workspace hover with the typed locale union. Shutdown acknowledged, then the process exited 1 with `context canceled`. Editor-specific integration was not run.                                               |
| `pnpm api:generate` / `pnpm api:check`                        | Exit 0. Inserted an extra generated-file fixture, verification returned exit 1, then removed it.                                                                                                                                                                     |
| `pnpm css:generate` / `pnpm css:check`                        | Exit 0. Exact class fixture passed and a missing class failed TS7 with TS2339, exit 1.                                                                                                                                                                               |
| `pnpm lint` / `pnpm lint:styles` / `pnpm lint:architecture`   | Exit 0. No final architecture warnings.                                                                                                                                                                                                                              |
| Negative FSD and cycle fixtures                               | Rejected alias and relative layer imports, type-only and inline import types, named re-exports, wildcard exports, dynamic imports, public-API bypasses and static/mixed/dynamic cycles. Each relevant command returned nonzero. Acyclic and allowed controls passed. |
| Stylelint selector fixtures                                   | Valid camelCase and nested states exit 0. Three invalid selectors exit 2. Temporary fixtures removed.                                                                                                                                                                |
| `pnpm format:check` / `git diff --check`                      | Exit 0. The user-provided SPEC was preserved.                                                                                                                                                                                                                        |
| `pnpm test`                                                   | Exit 0. 59 tests in 8 files.                                                                                                                                                                                                                                         |
| `pnpm build` / `pnpm check:bundle`                            | Exit 0 for both browser-entry budgets and compiled-code scans.                                                                                                                                                                                                       |
| `pnpm check`                                                  | Exit 0 in both the working copy and fresh dependency installation.                                                                                                                                                                                                   |
| npm audit, app production / app all / isolated tools          | Exit 0 each. No reported advisories at any severity. The audit included 51, 465 and 81 resolved dependencies respectively.                                                                                                                                           |
| Commitlint positive / negative input                          | Conventional Commit accepted, invalid subject exit 1.                                                                                                                                                                                                                |
| Docker image smoke                                            | NOT RUN. The local Docker client could not find a running Docker daemon.                                                                                                                                                                                             |

The old lock favored CSS parser/tokenizer 4.0.0, incompatible with the latest calc peer requirements. A fresh pnpm resolution picked 4.0.3 within declared ranges. Steiger's tracked lint-only install contains the TypeScript 5.9.3 dependency used by its published filesystem resolver. The application lock contains native TS7 only. Strict resolution caught a conflict when the two shared the application root. Steiger uses official ESM config loading and plain lint because upstream declarations reference a missing toolkit package and fail exact optional typing. Oxlint remains type-aware across the TypeScript project.

## Runtime decisions

- **Routing and DI.** Retained typed, code-based Router registration with lazy Home. Router and React composition share QueryClient and session dependencies. The Zustand store contains the client-only platform snapshot. Platform, API and session run with injected inputs. The fatal boundary provides real provider-independent recovery. No cross-cutting HOC was needed. Architecture lint uses Steiger, Oxlint for static/type cycles, and Vite's Oxc parser for cross-segment and dynamic gaps. Nonliteral dynamic module expressions are rejected to keep reachability checkable. Sass import locality beyond the checked convention is reviewed separately.
- **OpenAPI.** The provisional OpenAPI contract generates DTOs, a strict Valibot provider union, and a native Fetch client from the same source. A probe of Orval automatic validation missed error validation for an operation with empty success. The implemented wrapper uses generated schemas, checks request body before dispatch and declared status/media type before consuming a response, bounds decoded JSON at 32 KiB, validates structured error data, and handles 204 and caller cancellation. Unknown error codes fall back in localized UI. Read, exchange and logout have no path parameters, query inputs or user-controlled headers to validate. [Orval configuration](https://orval.dev/docs/reference/configuration/output/)
- **i18n.** Retained i18next and its React binding with typed selectors, verified interpolation and catalog parity. English/Russian locale switching updates the HTML language and direction without reload. Explicit choice precedes platform/browser preference. Removing the detector and dictionary merge reduced initialization complexity. The original build bundled both locale catalogs. The current build fetches one catalog as JSON at startup. Paraglide documents a browser-only no-reload escape hatch that still requires a React update mechanism. Lingui supports compiled catalogs and needs a separate extraction and compilation workflow. The existing i18next React binding met the typed and no-reload requirements without adding either workflow. A one-off Vite build reported module rendered lengths of 87,732 for i18next, 11,777 for react-i18next, and 3,248 for the two catalogs. These are bundler module metadata, before attribution of shared minification and compression. See the measured whole bundle below. [Paraglide runtime](https://paraglidejs.com/en/runtime) · [Lingui Vite setup](https://lingui.dev/installation#vite)
- **Security.** Redirects, unsafe protocols and external origin overrides from runtime data are blocked at validated boundaries. Raw launch fields are scrubbed before routing. Cookie security and origin/CSRF checks belong to the backend. NGINX example omits access logging for private query data and blocks public access to Vite metadata. Supply chain settings deny automatic Router skill linking and the optional Parcel watcher build. Esbuild's native install is explicitly allowed for Orval tooling. `@types/node` has one recorded pnpm age-policy exception for the exact checked version. Static distribution checks passed for expected module boundaries, source maps, environment files and common secret patterns.
- **SCSS.** Vite PostCSS Modules exports provide exact declarations, while Lightning CSS minifies the result. Shared Sass compiles without global side effects and is used in two FSD layers. Verified 19 distinct compact names, readable dev identifiers, consistent CSS/JS scope mapping, one global stylesheet entry and two palettes with the same nine tokens. Mobile Chrome confirmed light, dark and light fallback. Browser HMR updated an active selector and declaration, preserved the document, and removed the temporary class on restoration. The dev export callback still handles class edits. The generation command cleans up declarations after whole stylesheet deletions. Manual DevTools source stepping was not run.

## Bundle and browser measurements

Historical measurements before removal of the custom bundle check. Node gzip level 9 on each unique Web startup file, including the required lazy Home chunk and its stylesheet. The baseline used browser-default English and its example configuration. Raw byte counts are decimal. The historical gate capped compressed startup at 163,840 B JS and 15,360 B CSS.

| Startup assets       | Baseline raw | Baseline gzip | Final raw | Final gzip |
| -------------------- | -----------: | ------------: | --------: | ---------: |
| Web JavaScript       |      372,096 |       114,555 |   428,432 |    135,155 |
| Web CSS              |        3,234 |         1,063 |     3,111 |      1,469 |
| All built JavaScript |      372,096 |       114,555 |   473,474 |    151,671 |

The final build adds separate Telegram, VK, VK optional internal and shared capability chunks. Web Chrome loaded four JS/CSS resources, with no SDKs, devtools, mocks, workers or external scripts. Web CSS fits the budget even with a separate lazy stylesheet. Typecheck wall time was 0.866 s at baseline and 1.54 s at final scope. Baseline build wall time was 3.156 s. The final Vite build took 0.22 s wall time locally, with 135 ms reported by Vite. The fresh copy build reported 336 ms. SCSS generation/check took roughly 0.24 s. Dev Vite reported ready in 60 ms after the declaration command. No worker was introduced because session payload and style work are small and the representative browser trace had no final long tasks.

**Synthetic Chrome 158.0.8127.108.** Measured before the temporary development backend was removed and locale catalogs moved to runtime downloads. Three runs per condition, 390×844 viewport, 4× CPU throttling, 150 ms latency and 200 KiB/s downlink. Used the same Python static server implementation at two loopback ports without compression. Cleared browser cache for cold runs. Measured LCP and CLS with PerformanceObserver. Warm runs used native cache behavior, with no production caching/CDN configuration simulated.

| Lab metric                   |                            Baseline |         Final |
| ---------------------------- | ----------------------------------: | ------------: |
| Cold median LCP              |                            2,196 ms |      2,784 ms |
| Warm median LCP              |                               56 ms |        404 ms |
| Cold median DOMContentLoaded |                            2,182 ms |      2,418 ms |
| JS/CSS resource entries      |                                   2 |             4 |
| Cold JS/CSS transferred      |                           375,930 B |     432,118 B |
| Layout shift                 |                       0 in all runs | 0 in all runs |
| Long tasks                   | One 50 ms task across the cold runs | None observed |

The larger raw JS and lazy route requests increased synthetic startup latency. The cold uncompressed run exceeded the 2.5 s LCP reference. The Vite preview served compressed JS locally, so it was excluded from these direct comparisons. Field LCP/INP/CLS, real WebView latency, heap retention and production compression are NOT RUN. The static bundle gate does not assert a field Web Vitals result.

## Browser and deployment acceptance

Browser smoke passed after navigating through production guest, deep-link 404 recovery, locale switching and persistence, malformed Telegram launch cleanup, a fixture-only VK setup failure with retry, and Web startup network inspection. Verified keyboard focus, small and desktop viewport output, CSS theme changes, all three mode selections and HMR. Before the temporary backend was removed, a browser exercise covered delayed initial loading, success, guest, malformed response, 403, initial 503 then recovery, stale refresh, offline waiting and recovery, logout pending, logout failure, recheck and successful sign-out. No uncaught browser exceptions appeared in the main smoke run. A Query unit test confirms that an authenticated session and its private cache disappear on a validated 403.

Use `pnpm dev` for guest development. The [API docs](docs/api.md) show how to set the backend origin. Connect and validate the real backend using [docs/auth.md](docs/auth.md). Add platforms through [docs/platforms.md](docs/platforms.md) and place new slices by [docs/architecture.md](docs/architecture.md). Styling and recovery contracts are in [docs/ui.md](docs/ui.md). No live Telegram/VK authentication, cookie policy, real client WebView support, production CSP, GitHub runner execution, deployment or remote repository mutation was performed.

## Follow-up tooling verification

The root `scripts/` directory and both project-defined Vite plugins were removed. Vite registers the official React plugin. The pnpm commands remain available from the project root. `pnpm check` exited 0 with 53 tests and the same bundle totals. The updated bundle check rejected modified build output and an intentionally eager embedded SDK. The CSS export callback still produced exact declarations. `css:check` rejected an orphan and `css:generate` removed it. These negative checks used a temporary copy.

## Temporary backend removal

Removed the browser mock backend, generated mock outputs, Faker and the development mock command. The OpenAPI build now generates only the Fetch client and Valibot schemas. Three tests specific to the retired mock backend were removed. The existing API and session unit tests remain. Offline frozen install, OpenAPI generation and drift checks, and the complete `pnpm check` passed. Chrome also confirmed that the former mode and query parameter render the ordinary guest state.

## Centralized locale downloads

English and Russian now live in one public JSON file per language. The app downloads the selected catalog without cookies, validates its contract, and resolves the configured default if that catalog is unavailable. Catalog keys and interpolation parameters still participate in native TypeScript checks. No dependency or Vite plugin was added.

`pnpm check` passed with 59 tests. Chrome verified one initial catalog request, a switch without document reload, persistence, and the configured default when the custom directory was missing. At gzip level 9, the standalone English JSON is 762 B and Russian is 1,042 B. These downloads are measured separately from the JS and CSS budget.

## Filename conventions

Application and tooling file stems use kebab-case, including SCSS Modules, locale metadata, and generated API schemas. Standard tool entry points and compound extensions retain their required format. Audited 149 project files with those exceptions. No naming violations were found. SCSS and OpenAPI regeneration and `pnpm check` passed with 59 tests.

## Entrypoint split

The browser entry is `src/app/index.ts`. The lifecycle coordinator and root React component live in `src/app/entrypoint/`. Platform startup, locale loading and session setup live in app scripts. `pnpm check` exited 0 with 59 tests. A Chrome production smoke run confirmed guest startup, the 404 route and malformed embedded-launch recovery.

## App structure cleanup

`src/app` now has 20 files, down from 22. Layout files are co-located directly under `layouts`, the home route is defined where the router is created, and catalog configuration and loading share one module. `pnpm check` exited 0 with 59 tests.

## Interface-first TypeScript contracts

Handwritten object contracts, including component props, use interfaces. Components declare their React return types directly. Functions, methods and hooks have explicit returns, and callbacks can use their contextual contracts. Unions, mapped types and types derived from schemas or library generics retain aliases. Valibot validates external data, and generated OpenAPI code follows its generator.

Oxlint rejected an object alias, an unannotated component return, and React component type wrappers imported under an alias or used as qualified types. The restricted-imports rule also requires named or default React imports in place of namespace imports. Native TypeScript reported TS2322 for invalid component and async return values. `pnpm check` exited 0 with 59 tests. Web startup measured 134,750 B gzip JS and 1,465 B gzip CSS, within both budgets.

## Module layout and shared styles

`shared/platform/index.ts` exports the adapter entry, React integration and platform contracts. `app/scripts/index.ts` exports platform, locale and session initialization. API and i18n code is grouped by responsibility. Layout, page and widget files live in component directories. Source inventory found no empty directories.

Production timeouts, size limits and status comparisons use named constants. An Oxlint fixture rejected a raw timeout and accepted a named one. An architecture fixture rejected a deep startup import and accepted the public entry point. Both checks used the project rules.

The Sass helper entry compiles without emitting global CSS. Both production CSS assets matched the previous rules and order after normalizing generated selectors. Moving the modules changed selector hashes because the generator uses source paths. `pnpm check` exited 0 with 59 tests across 11 files. Compressed Web startup measured 135,013 B JS and 1,467 B CSS, within both budgets.

## AI instruction update

`AGENTS.md` records the current project decisions. Claude Code imports those instructions from `CLAUDE.md`. `SPEC.md` remains the original modernization scope. Verified the shared instructions, named source entry points and inline descriptions in `.env.example`. `pnpm check` exited 0 with 59 tests.

The remaining guidance on code structure, React, performance and workflow was merged into `AGENTS.md`. Removed 27 editor-specific rule files and both configuration references. A repository search found no remaining references, and `CLAUDE.md` contains only the shared import. The full quality gate passed after the removal with 59 tests.

## FSD slice boundaries

The Home session panel owns its JSX and stylesheet. Status and retry coordination live in the Home model, and the localized error formatter lives in its library segment with the original test. Navigation owns language selection in its model. The session entity keeps launch-to-session transitions in its model, and reads and logout in distinct API directories. The root entry points continue to expose the same symbols.

`pnpm check` exited 0 with 59 tests. The source inventory found components, styles and style declarations in the page and widget UI directories. Both production stylesheets matched their earlier CSS rules and order after normalizing generated class names. Browser smoke verified guest Home, switching between English and Russian, persistence on a deep link, and returning from the 404. The browser console reported no errors. Browser smoke ran in guest mode. Compressed Web startup measured 135,152 B JS and 1,469 B CSS, within both budgets.

## Home session grouping

`home/model/session/` groups the status hook with the session retry rule and its tests. Six cases passed before and after extracting the rule. The Home entry point still exports the screen. `pnpm check` exited 0 with 65 tests. Compressed Web startup measured 135,159 B JS and 1,469 B CSS, within both budgets.

The formatter and its test now share `home/lib/session/`. The full quality gate passed after the move with 65 tests and identical production assets.

## Slice and segment entry points

Every populated segment in the five slices now has a named internal `index.ts`. The five slice roots re-export their original public symbols from those indexes. Home groups status and retry by purpose, Navigation groups locale selection, and the session entity groups cache, dependencies and lifecycle. The structural check verified the five public export lists, nine segment indexes and their import boundaries. `pnpm check` exited 0 with 65 tests. Web startup measured 135,155 B gzip JS and 1,469 B gzip CSS.

## Native CLI cleanup

The local OpenAPI contract now lives in `src/shared/api/contract/starter-api.yaml`. Generation and drift checking use the pinned Orval CLI. Its cleanup preserves declaration files by design, and the configured generator emits ordinary TypeScript source files. A temporary fixture produced all three drift statuses and verified that checking wrote nothing. Regeneration removed the obsolete source and reproduced the original output byte for byte.

The architecture command invokes Steiger directly through pnpm with scoped polling because its default filesystem watch exceeded the local descriptor limit. In temporary fixtures, Steiger accepted a deep App segment import and Oxlint accepted a cycle through dynamic import. The supplemental check rejected both. CSS declarations still consume Vite's exact export map, the locale generator still prepares the runtime and TypeScript contract from JSON, and the bundle check still measures the startup graph against gzip budgets. The full `pnpm check` exited 0 with 65 tests and identical production assets.

## Standard tooling only

The current workflow removes the four custom checks and generators from `tools/`. Steiger and its official FSD plugin now install with the root dependencies. pnpm omits the unused optional TypeScript peer of Steiger's `tsconfck` dependency, and the separate filesystem package uses its own TypeScript runtime. The project compiler is TypeScript 7. Steiger's native rule rejected an entity importing from Pages. Oxlint retains its standard checks, with a narrow typing exception for Steiger's published configuration declaration.

Vite supplies CSS Module types and scoped names. i18next selectors take their key types from the English public JSON. The removed generators provided per-class typing, compile-time interpolation checks and exact remote catalog parity. Downloaded catalogs now use a Valibot structural check, and TypeScript checks key parity for the two local catalogs. The previous gzip budget gate is superseded by Vite's standard build output.

The root frozen install and `pnpm check` exited 0. All 65 tests passed. A browser smoke run verified the session panel's CSS Module layout, guest startup, switching between English and Russian and an empty browser error log.

## Platform commands and subscriptions

App startup activates one adapter. React selectors subscribe to the existing vanilla Zustand store. The public `platform.haptics.impact()` command is available outside React and does not read session state. Telegram returns `true` after dispatch. VK checks support, awaits the bridge reply and validates its success payload. Web, unavailable hosts and calls before readiness return `false`. Native failures reject the command. Raw launch data still flows directly to the backend exchange through App initialization.

`pnpm check` exited 0 on Node.js 26.15.0 and pnpm 12.28.0. All 72 tests in 15 suites passed, including seven new dispatcher and SDK tests. Vite emitted a 133.59 kB gzip entry and separate Telegram and VK chunks of 8.13 kB and 2.73 kB gzip.

The production preview showed the Web platform and guest session with neither embedded SDK loaded. An invalid Telegram fragment was removed and produced the launch error. A VK launch outside the VK host loaded only its SDK, removed the launch parameters and showed the error with retry after the startup timeout. Live Telegram and VK devices and a deployed backend were outside this verification.

## Platform class and singleton

The app uses one `Platform` instance with a stable Zustand store. Each connection controls its own startup and disposal, and a disposed connection cannot affect a later one. The public `platform` export provides commands through `PlatformAdapter`. `usePlatform(selector)` reads the same instance's store. Concrete classes implement Web, Telegram and VK behavior.

`pnpm check` passed all 73 tests in 15 suites. Vite emitted a 133.63 kB gzip entry and separate Telegram and VK chunks of 8.20 kB and 2.76 kB gzip. The production preview showed Web guest startup without loading the embedded SDKs and stripped an invalid Telegram fragment before showing its launch error. The embedded SDKs were covered with test doubles. Live Mini App clients and a deployed backend were outside this verification.

## Platform control flow

The built-in Oxlint `curly` rule reported 39 missing blocks in `src/shared/platform` and `src/app/scripts/platform` before the change. The same scoped command passed after the edit. `pnpm check` passed all 73 tests. The Telegram lifecycle test now verifies that locale metadata and the SDK theme reach the snapshot while launch credentials are returned separately.

## Vite configuration restoration

The root Vite config selects one profile in `vite/`. Each profile includes the shared React plugin and source alias. Dev uses fixed port 3000, automatic browser opening and readable CSS Module names with CSS source maps. Production uses compact module names, a single stylesheet, Oxc JS minification and Lightning CSS minification. Vite's modern browser matrix and hashed asset layout support the existing WebView and caching policy. The previous image optimizer, imagetools and SVGR had no asset or import consumers in this project. The HTML minifier's only current input is the 519-byte entry document.

Restored `vite-plugin-compression2` 2.5.4 and `vite-bundle-analyzer` 1.3.9 as build dependencies. `pnpm build:compress` emitted ten gzip and ten Brotli files, all verified by byte-for-byte decompression. `pnpm build:analyze` generated `build/analysis/stats.html`. The analyzer CLI keeps its source-map build isolated from deployment and avoids a second bundler dependency. `pnpm check` passed all 73 tests.

The Docker image built from a frozen install. A loopback run returned `Content-Encoding: gzip` and `Vary: Accept-Encoding` for HTML, JS, CSS and the English catalog. The response bodies matched their on-disk `.gz` files and decompressed to the identity responses. The entry JS transferred 131,832 bytes of gzip from 420,281 original bytes. The stylesheet transferred 1,265 bytes from 3,122 original bytes. The template Nginx serves gzip, and the build also exports Brotli files for compatible hosts. [Nginx static gzip](https://nginx.org/en/docs/http/ngx_http_gzip_static_module.html)

Vite's `resolveConfig` confirmed the dev profile for `vite`, the production profile for `vite build` and `vite preview`, and `dist` for preview even with compression and analysis flags enabled. `pnpm check` passed all 73 tests after correcting the root dispatcher.

## Development home

The development Home route uses Vite's `Object.keys(import.meta.glob(...))` to display file names. The scope covers TypeScript, SCSS and YAML under `src`, locale catalogs, Vite settings and four root files. It is a project overview. Hidden files, dependency trees and build output are outside that scope. No new dependencies or plugins were added.

Chromium matched all 110 displayed file paths to the selected files on disk. The panel was centered on both axes at 320×640, 375×667, 390×844, 768×1024, 1280×720 and 1440×900. Keyboard disclosure, a nested folder on the narrow screen, language switching with an open folder, light and dark palettes and the Web guest state were checked locally. Live embedded hosts and authenticated sessions were outside this UI check.

`pnpm check` passed 74 tests in 16 suites. The production preview matched the original 1280×800 screenshot byte for byte. The production assets contain no tree module or file inventory. The English and Russian public catalogs include the new labels.

## Dev server restart

`pnpm dev` uses the `kill-port` CLI from `kill-port-process` 5.0.0. This development dependency has no runtime dependencies and stays out of the browser bundle. The `--silent` flag lets startup continue on a free port and suppresses cleanup errors. Vite still fails if port 3000 remains occupied.

On macOS, two consecutive starts on a temporary port served HTTP from different Vite processes. The existing server on port 3000 returned HTTP 200 for the app and its entry module. The frozen install and `pnpm check` passed, including 74 tests in 16 suites.

## Vite profile selection

The original selector loads production for every build and for `serve` in production mode, including default preview. Other serve modes use development. The selected factory receives Vite's environment so build flags still respect the requested mode. File names retain the project's kebab-case convention and explicit TypeScript extensions.

Node import tracing and Vite's `resolveConfig` verified one selected profile per invocation across development and production serve, production and staging preview, and production and development builds. Both profiles retained React and the source alias. All ten gzip and Brotli pairs decompressed to the original bytes. Bundle analysis wrote `build/analysis/stats.html`. The full `pnpm check` passed 74 tests in 16 suites.
