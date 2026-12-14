# Development rules

**Keep it simple.** Start with the standard solution and use the tool's defaults. Put review expectations in these rules when the standard tools do not enforce them.

<!-- caveman-default -->

## Caveman

At the start of each local Codex chat, load the installed `caveman` skill and apply its standard concise style to chat replies by default. Preserve the user's language, technical details, and any detail they ask for. If the user says `stop caveman` or `normal mode`, use normal prose for the rest of that chat unless they ask to re-enable Caveman.
<!-- /caveman-default -->

Use this file as the shared source of project instructions. Codex reads it directly. `CLAUDE.md` imports it for Claude Code. Follow these rules when older examples in `SPEC.md` describe superseded layouts, tooling, or mocks.

Read the nearest public API and reuse existing logic before adding code. Write code, documentation and commit messages in English. Put UI copy in locale catalogs.

## Code and readability

- Give each function, component or module one responsibility. Prefer the smallest design that fits the project and preserves existing consumer contracts, including error behavior. Extend behavior through narrow interfaces and explicit composition. Remove dead code and unused exports. Extract repeated logic when it has a shared owner and avoid speculative abstractions.
- Use arrow functions for helpers, factories and components. Use a declaration for a generator, required hoisting or a framework requirement. Write self-explanatory code. Reserve comments for public contracts or non-obvious workarounds.
- Use names that describe the value or action. Prefer short locals and meaningful public names. Use familiar abbreviations such as `id`, `url` and `api`. Use plural names for collections and positive boolean names such as `isOpen`, `hasAccess` or `canRetry`. Name numeric values by what they measure. Name functions with specific verbs and event handlers with `handle*`. Use `on*` for public callback props and `use*` for hooks.
- Keep one conceptual operation per line and separate independent phases with blank lines. Wrap long calls, objects, conditions and JSX into readable blocks. Prefer early returns over nested branches or ternaries. Separate arrange, act and assert phases in tests. Use Oxfmt for the formatting baseline.
- Use braces and a multiline body for every `if`, `else` and loop, even when the body contains one statement. Put calls, `return`, `throw`, `break` and `continue` on their own lines inside the block. Keep a guard close to the value it checks. Use a blank line between independent guards and before moving to the next operation. Keep `else` attached to its `if`.
- Group imports with one blank line between groups. Start with styles, then external packages with React first, Shared utilities, FSD composition, relative modules, API and assets. Sort by path within a group where practical. Combine type and value imports from the same path with inline `type` specifiers.

## Tooling and configuration

- Use Node.js 26.x with a minimum of 26.15.0, the pinned pnpm version, and the native TypeScript 7 compiler. Keep retained dependencies on stable compatible releases. Check package compatibility and use the frozen lockfile. Favor existing dependencies and native APIs. Justify new dependencies by need and bundle impact.
- Expose standard CLI commands through `package.json`. Keep the root free of `scripts/` and `tools/` directories. `src/app/scripts/` is for application initialization.
- Use Steiger's FSD rules, built-in Vite SCSS Modules and standard i18next resource typing. Review CSS class names, translation placeholders, dynamic import cycles and cross-segment imports against these rules.
- Document each public setting on its own line in `.env.example` as `NAME=value # Description`. Explain its purpose, default and accepted values where relevant. Keep credentials out of client environment settings.

## Ownership

| Layer or state | Responsibility                                                      |
| -------------- | ------------------------------------------------------------------- |
| App            | Composition root, routes, bootstrap and global CSS import           |
| Pages          | Route-specific presentation and composition                         |
| Widgets        | Reusable major UI blocks                                            |
| Features       | Reusable user actions with business value                           |
| Entities       | Domain state and query operations such as session                   |
| Shared         | Platform adapters, API contracts, locale contract and shared styles |
| Router         | Navigation and URL state                                            |
| TanStack Query | Server state and session cache                                      |
| Zustand        | Client-only platform snapshot                                       |
| Local React    | Ephemeral UI state                                                  |

Use the FSD import direction `app → pages → widgets → features → entities → shared`. A slice's root `index.ts` is its public API. Modules outside the slice import from that entry. App and Shared use the root `index.ts` of each importable technical segment as their public API. Avoid self-imports through the public entry, deep imports across owners, wildcard exports, cycles and layer-wide barrels.

Every nonempty slice segment has an internal `index.ts` with named re-exports from its responsibility folders. The slice root re-exports its public symbols from those segment indexes. Within a slice, import another segment through its relative entry point, such as `../../model`. Inside the same segment, import implementation files directly. Export the symbols each entry point's consumers actually use. Put slice UI under `ui/<component-name>/` and co-locate styles and tests with their owners.

Use `ui/` for components, markup and styles. Keep straightforward display formatting and local event handlers close to the component. Put state, workflow rules and their hooks in `model/`, backend operations and Query bindings in `api/`, slice-local helpers in `lib/`, and standalone configuration in `config/` when needed. Create a segment when the slice owns code with that responsibility.

Within a slice segment, group files in folders named for their responsibility, including a single implementation file and its test. Group hooks by the behavior they own. Keep pure rules in purpose-named folders with their tests. For example, `home/model/session/status/` owns the session status hook, `home/model/session/retry/` owns retry policy, and `home/lib/session/` owns session helpers. Add a folder when its responsibility exists.

Keep domain APIs, state and queries in their entity or feature. Keep generic reusable hooks in named modules under `shared/lib` and domain hooks in their slices. Reuse Shared UI through its named public exports. Keep page composition and route wiring separate from business logic.

Use kebab-case for project directories and file stems, such as `root-layout.tsx`. Keep tool-defined filenames, public `index.ts` files, Sass partial prefixes, and compound extensions such as `.test.ts`, `.d.ts` and `.module.scss`. Use PascalCase for React component identifiers. Keep directories meaningful and remove empty ones.

## Startup and external boundaries

- Keep `src/app/index.ts` as the browser entry. It imports the global stylesheet and starts `entrypoint/bootstrap.tsx`. Bootstrap coordinates startup, mount and cleanup. `entrypoint/app.tsx` composes React providers. Expose initialization from `app/scripts/index.ts` with implementations in `platform/`, `locales/` and `session/`.
- Use `src/shared/api/contract/starter-api.yaml` as the HTTP contract. Generate the Fetch client and Valibot schemas with Orval and check them with its `--outdated` flag. Validate operation inputs, success payloads and declared errors at the API boundary. Keep generated output read-only and call validated requests through domain queries.
- Use the configured backend for session data. Keep frontend mock backends, mock workers and mock modes out of the project. Keep fake transports and SDK callbacks inside unit tests. Backend code verifies launch credentials, CSRF and authorization. Use React escaping and validated external origins. Keep devtools behind an explicit development gate.
- Inject network, SDK and storage boundaries through narrow typed props, context, constructor parameters or small factories. Keep replaceable implementations selected at one composition point. Use scoped React Context for shared dependencies. Use slots or a component wrapper for demonstrated cross-cutting behavior. Preserve props, stable identity and refs where the wrapper exposes them.
- Define pending, idle, empty, success, stale, offline, failure and mutation behavior where applicable. Preserve valid data on transient refresh failure. Clear private queries on confirmed access loss or identity changes. Prefer bounded recovery that preserves focus and user input.

## Platform features

- Use one `Platform` instance in the app. Export it as `platform` from `shared/platform/index.ts` with the public command interface. Connect the instance from `app/scripts/platform` before React mounts. Keep launch capture before routing and the selected SDK inside its lazy adapter. Keep raw launch credentials out of public snapshots, URLs after capture, logs, query keys, storage and analytics. Pass them to the session exchange through app initialization. The backend verifies identity.
- Define shared operations in `PlatformAdapter`. Implement the interface in `Platform` and in all three concrete adapter classes. Delegate from `Platform` to the selected adapter. When a host lacks a feature, return the operation's documented unsupported result from that adapter. Keep platform switches and native SDK arguments out of shared callers. Check current SDK docs and the installed types for support, permissions and response semantics. Handle sync dispatch, asynchronous replies and expected unavailability inside each adapter. Propagate unexpected failures and keep the result honest about what the host confirms.
- Publish validated host state to the existing Zustand store. In React, use `usePlatform(selector)` for subscriptions and `platform` in event handlers for commands. Keep shared hooks platform-independent. Call an SDK-only React hook at the top level of a dedicated component if a host requires it. Tie SDK subscriptions and in-flight startup work to adapter cleanup and ignore updates after disposal.
- For each feature, test the supported path, unsupported behavior and any failure or cleanup paths across Web, Telegram and VK with co-located tests. Use the existing `haptics.impact` implementation as the reference. Record whether the operation was verified in live hosts. See [platforms](docs/platforms.md).

## Localization

Keep one central JSON catalog per language in `public/locales/<locale>.json`. App initialization loads the selected catalog from `VITE_LOCALES_URL`, a same-origin path or HTTPS directory. If the selected catalog cannot load or validate, try `VITE_DEFAULT_LOCALE` in that directory, then its local public JSON. Use i18next's typed selectors with a type-only import of the English catalog. Match keys and interpolation parameters across catalogs. Translate stable error codes at the UI boundary and provide a fallback for unknown codes.

## TypeScript contracts

Use `interface` first for named object contracts, including props. Prefer `extends` when composing interfaces. Use `type` where the contract needs a union, mapped or conditional type, callable alias, or a type derived from a schema or library generic. Reuse framework-supplied contracts when they fit.

Declare components directly without `FC`, `VFC`, `FunctionComponent`, `VoidFunctionComponent` or aliases of those types. Type props at the parameter and declare the actual result, such as `ReactElement` or `ReactElement | null`. Use `ReactNode` for children and extend native attributes when the component forwards them. Give functions, methods and hooks explicit return types. Contextually typed callbacks can use the supplied signature. Keep strict TypeScript settings, including exact optional properties and unchecked index checks. Avoid `any`, unsafe casts and non-null assertions. Reserve diagnostic suppression for deliberate negative type checks. Validate external values with Valibot and derive types from schemas where useful. Generated API code follows its generator.

Declare fixed limits, defaults, storage keys and protocol values as module-level `UPPER_SNAKE_CASE` constants owned by the relevant module. Include units where useful, such as `REQUEST_TIMEOUT_MS`. Export a constant through the owner's public API when another owner needs it. Use ordinary literals for indices, counters and test fixtures. Keep local names short where the surrounding scope gives the meaning. Give public names enough context for callers.

## React and data flow

- Keep components declarative. Destructure props where it helps. Arrange the body as state and refs, derived values, handlers, effects, early branches, and JSX. Move business logic and expensive preparation to the relevant hook, domain module or child. Use 100–150 lines as a component-size guideline and decompose components over 300 lines.
- Keep state local and store source data once. Derive cheap values in render and update data immutably. Pass only what consumers need. Split context and components by update frequency or responsibility. Avoid equivalent state updates, redundant props and effect-driven update cascades.
- Call hooks unconditionally at the top level. Reserve effects for external synchronization, subscriptions and imperative APIs. Keep dependencies complete. Clean up timers, listeners and subscriptions, and cancel in-flight work as appropriate.
- Use TanStack Query for caching, deduplication and background updates. Share query keys for the same resource and avoid fetch waterfalls and oversized payloads. Control races with cancellation or request identity. Surface errors or apply an explicit recovery policy.

## Performance and size

- Reduce work before tuning it. Consider time, space and frequency. Use a readable single pass when it avoids intermediate allocations. Use `Map` for repeated keyed lookups and `Set` for membership where they fit the workload. Keep large transforms and synchronous work off hot render paths. Profile with React DevTools or browser traces and verify gains before keeping optimizations.
- Prefer local state and smaller subtrees before adding memoization. Use module-level constants for static props where identity matters. Use `memo`, `useMemo` and `useCallback` for expensive work, meaningful consumer identity requirements or measured rendering waste. Keep custom hook APIs small and their return identities stable when callers depend on them.
- Use stable IDs for dynamic lists. Give rows narrow props, stabilize callbacks when memoized rows need it, and consider event delegation and virtualization for long lists. Mount heavy UI only when needed.
- Respect the frame budget, about 16 ms at 60 Hz. Prefer transform and opacity for animation and `requestAnimationFrame` for JavaScript motion. Avoid repeated layout reads and writes in a hot loop. Use `will-change` and `contain` only with a demonstrated benefit.
- Split code by route and lazy-load heavy features. Import only what is needed. Keep dependencies, images, fonts and emitted code small. Inspect Vite's production output when a change affects startup.

## Styles

Use co-located `example-name.module.scss` with Vite's CSS Modules support. Use local camelCase selectors such as `.root`, `.actionGroup` and `.selected`. Compose classes with `clsx`. Scope nesting to states, pseudo-classes and useful media queries. Use CSS custom properties for runtime styling.

Load `shared/styles/global.scss` once from `src/app/index.ts`. Put theme tokens in `shared/styles/variables/` and the reset, element defaults and mixins in `shared/styles/abstracts/`. The side-effect-free `shared/styles/_index.scss` exposes compile-time helpers to `@use "@/shared/styles" as scss;`. Use CSS-only palettes selected by `html[theme="light"]` or `html[theme="dark"]`, with light fallback. Leave theme selection to the host.

## Workflow

1. Audit the relevant code and requirements. Work through implementation and verification. Continue independent work if a blocker prevents one part.
2. State the public invariant before changing behavior. Add a focused, co-located `*.test.ts` in Vitest's Node environment and observe the expected failure. Make the smallest fix and rerun the targeted test. Use static checks for changes to documentation, styles or configuration without a behavior change.
3. Run `pnpm check` for code changes. Use relevant static checks for documentation-only work. Preserve tests, type safety and architecture rules. Update an assertion or contract only when the requirement changes, and explain the change.
4. Record progress in `WORKLOG.md`. Record actual checks, metrics, decisions and limitations in `REPORT.md` when they affect the deliverable.

See [architecture](docs/architecture.md), [auth](docs/auth.md), [platforms](docs/platforms.md), [API](docs/api.md), [testing](docs/testing.md), [security](docs/security.md), [performance](docs/performance.md), and [UI](docs/ui.md).
