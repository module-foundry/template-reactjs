# Architecture

`src/app/index.ts` loads `shared/styles/global.scss` and calls `app/entrypoint/bootstrap.tsx` directly. The bootstrap coordinates startup, router creation, React mounting and cleanup. `app.tsx` composes the root providers and router. The public `app/scripts/index.ts` exports the startup functions from `platform/`, `locales/` and `session/`. The platform captures the launch before router initialization. The router and React context share one session dependency bundle and QueryClient.

| Change                              | Place it in                    |
| ----------------------------------- | ------------------------------ |
| Initialization and routing          | `app`                          |
| Content unique to one URL           | `pages/<slice>`                |
| Reused composed UI block            | `widgets/<slice>`              |
| Reusable user action                | `features/<slice>` when needed |
| Shared domain model or query        | `entities/<slice>`             |
| Domain-neutral runtime code and CSS | Named segment under `shared`   |

Add a page under `src/pages/<slice>/ui/<component-name>/`, export the screen from `ui/index.ts` and re-export it from the slice root. Bind it from `src/app/router/routes/` with `lazyRouteComponent`. Extend an existing slice when it owns the same business responsibility. Read [AGENTS.md](../AGENTS.md) for the allowed import direction.

## Slice segments

Use `ui/` for presentation, `model/` for state and workflow, `api/` for backend operations and Query bindings, and `lib/` for local helpers. Add `config/` when the slice has standalone configuration. Each segment has a concrete owner and purpose. [FSD slices and segments](https://feature-sliced.design/docs/reference/slices-segments)

The project uses an internal `index.ts` per nonempty slice segment. Sibling segments use that relative entry point. Files inside the same segment import each other directly. The slice root exposes its public API through named re-exports from those segment entry points.

Home exposes `Home` through `ui/index.ts`. Its session panel uses `model/index.ts` for the hook in `model/session/status/` and `lib/index.ts` for the formatter in `lib/session/`. The hook uses the private rule in `model/session/retry/` directly. Each test stays with its implementation.

The session entity groups cache, dependencies and lifecycle under `model/`, and queries and mutations under `api/`. Navigation keeps language selection under `model/locale-selection/`. The 404 and route error pages expose their components through their `ui/index.ts` files.

## Routes and state

Code-based route definitions retain TanStack Router's registered types and browser history. A future protected route can use `beforeLoad: requireSession` from `src/app/router/guards/require-session.ts`. That guard awaits the same QueryClient cache as `useSession()`, redirects a confirmed guest to Home, and lets other errors reach Router's boundary. The backend owns access enforcement.

Query holds the last validated backend session and private data. Use `["private", identity, ...]` for private query keys. Session expiry and identity change clear that cache. App initialization connects the shared `Platform` instance. Its public `platform` export dispatches commands to the selected adapter and `usePlatform(selector)` reads the instance's vanilla Zustand store. The `shared/platform` public API serves consumers while `adapters/`, `launch/`, `runtime/` and `react/` own the implementation. Router owns URL state and React owns temporary local UI state.

React composition fits this starter. `FatalBoundary` wraps the mounted shell with a provider-independent recovery action. Add a typed HOC only when multiple components need the same lifecycle or cross-cutting wrapper. Declare the wrapper outside render, carry props and ref behavior, and keep route guards at the route.

## Localization

All messages live in `public/locales/<locale>.json`, with one JSON file per language. The app localization scripts own downloads and the i18next instance. Shared defines supported language codes. i18next selectors get their key types directly from the English JSON, and Valibot validates downloaded catalog structure.

| Public setting        | Purpose                                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `VITE_LOCALES_URL`    | Catalog directory on the app origin or an HTTPS directory. The default is `/locales/` under the Vite base path.  |
| `VITE_DEFAULT_LOCALE` | Supported language to use when no preference resolves or the requested catalog is unavailable. Defaults to `en`. |

The app requests the selected language only. The app tries the configured default in the same directory after a failed download or invalid catalog. If that fails, it tries the default JSON from the app's own public assets. Language changes preserve the document and session. Successful catalogs are kept in memory and the selected language is saved locally.

To add messages, update the English and Russian JSON files together and match interpolation names across languages. TypeScript checks the local catalog key structure during typechecking. Review message parameters when editing catalogs. For another language, add its JSON file and an entry in `src/shared/i18n/locale/locale.ts`. Remote catalogs must serve nonempty dictionaries of nonblank messages in an `application/json` response with a body of at most 64 KiB. For a cross-origin directory, allow the frontend origin in CORS and the catalog origin in CSP `connect-src`. Serve the JSON files with revalidation because their URLs are stable.

## Mechanical checks

`pnpm lint:architecture` runs Steiger's FSD rules. Strict locality and named exports are explicit and slice significance is advisory. Oxlint detects static and type-only cycles. Review public entry points across App and Shared segments and cycles involving dynamic imports. Sass uses the public `@use "@/shared/styles"` contract and Stylelint.
