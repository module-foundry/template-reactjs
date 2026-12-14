# Modernization work log

## Baseline on 2026-12-11

- Started on `master` at `origin/master`. `SPEC.md` was the only untracked file. It remains the user-provided scope.
- Repository uses code-based TanStack Router, TanStack Query, Vite 8, React 19, strict TS 5.9.3, English/Russian translations and SCSS. There is no tracked GitHub Actions workflow, OpenAPI contract, API generator, platform adapter or backend. The Pages publisher is a package script.
- Runtime inventory: React, Router, Query, Valibot, i18next, its browser detector and React binding, and clsx were imported. Router devtools was statically imported. Ky created an unused client. Zustand was installed without a store.
- Dev inventory: Vite's React/CSS tooling was active. The image optimizer, imagetools, SVGR and minify plugins registered with Vite. No JSX imported an SVG component and the application shipped no optimized image assets. Compression was used only in Docker. Browserslist backed the old CSS/JS target, Terser minified JS, and the analyzer was optional. ESLint, Stylelint, Steiger, Prettier, Jest, commitlint, lint-staged and Husky were present.
- Shell default was Node 24.21.0. All project checks used the already installed Node 26.15.0 and pnpm 12.28.0. Frozen baseline install linked 930 packages and exited 1 due to unapproved native build scripts. Typecheck (0.866 s), ESLint (1.435 s), Stylelint (0.567 s), Jest (1.726 s, 9 tests), and Vite production build (3.156 s wall time) passed with the linked packages. Original Steiger exited 1 with `EMFILE` from macOS file watching and passed with scoped polling enabled. It used the original configuration, which disabled the insignificant-slice heuristic.
- Baseline Vite manifest lists one Web entry with 372,096 bytes of JS and 3,234 bytes of CSS. Node gzip level 9 yields 114,555 and 1,063 bytes respectively. The build used the baseline example environment fields and a reserved test API origin. Outputs and command logs were saved under `/tmp/react-template-baseline`.

## Implementation sequence

1. Pin the local toolchain and update retained dependencies against npm latest tags, declared peers and engines. Start strict native type checking and remove duplicate tooling.
2. Keep code-based routes and the app shell. Put platform startup, QueryClient and router composition in App, SDK access in Shared, and server-backed session state in Entities.
3. Generate the provisional HTTP contract through Orval and verify the tested Fetch/Valibot boundary. Keep dev fixtures behind a Vite-only entry point.
4. Adopt exact SCSS exports and CSS-only theming. Keep one typed i18next runtime for no-reload language switching in embedded clients.
5. Verify negative architecture and CSS fixtures, frozen checks, startup graph, security audit and usable local states. Record evidence and limitations in REPORT.md.

## Toolchain and implementation checkpoints

- Compared npm latest tags, engines, and peers. Pinned Node 26.15.0, pnpm 12.28.0, and native TS 7.0.2. The first strict resolution found a stale SCSS parser/tokenizer pair in the old lock and Steiger's optional TS5 peer. Regenerated the application lock against compatible latest releases. Isolated official Steiger under its own frozen tool root so its private compiler API dependency does not enter the app's dependency tree. Both installs and peer checks passed.
- Retained code-based TanStack routes and added explicit platform, transport and session composition. Migrated component SCSS and localized copy. The one i18next runtime supports typed selectors and in-place language switching. Vite's actual CSS export map drives exact declarations. The browser's existing markup includes a light fallback and begins platform boot only after capturing launch data.
- Added the provisional Orval contract, mock cases, typed Fetch/Valibot boundaries, and Node-only Vitest coverage. Unit tests reproduced cached identity after confirmed 403, guest misclassification after a cancelled exchange, credentialless embedded expiry, and acceptance of an oversized response. Each regression passed after its implementation fix. Reserved-field cleanup now scrubs orphaned platform fields while keeping unrelated navigation and generic query parameters. Updated the new platform test to reflect that stricter URL contract.
- Verified codegen drift, Steiger and Oxlint negative fixtures, Sass class names and TS7 declarations, CI command sequence, browser guest and mock flows, recovery, and gzip startup budgets. The npm registry reported no advisories in the production, app-wide or Steiger audits. No publishing or remote changes were performed.

## Follow-up tooling cleanup

- Removed `scripts/`. OpenAPI generation lives beside the contract and the remaining command-line tools live under `tools/`. The pnpm commands retain their original names.
- Removed both project-defined Vite plugins. CSS declarations use the built-in CSS Modules export callback, with orphan cleanup in `pnpm css:generate`. Bundle verification inspects a fresh in-memory Vite build and compares it against `dist` without emitting a module inventory.
- `pnpm check` passed with 53 tests and identical startup bundle sizes. Temporary fixtures verified rejection of stale JS output, orphan SCSS declarations and an embedded SDK in Web startup.

## Temporary backend cleanup

- Removed the development mock backend and its generated outputs, the Faker dependency, the launch mode, and the mock-specific UI. Only the configured backend supplies session data.
- Verified the offline frozen install, API regeneration and `pnpm check`. The remaining 50 tests passed. Chrome confirmed the former URL flag can no longer activate a test session.

## Centralized localization

- Moved locale messages out of bundled TS catalogs into public JSON with one file per language. App bootstrap loads the selected locale from the configured directory and falls back to the configured default. The shared generated key and parameter contract preserves type safety and validates downloaded catalogs.
- Recorded RED for configurable default selection. `pnpm check` passed after implementation with 59 tests. Chrome confirmed lazy download, in-place switching, persistence and local fallback when the configured directory was unavailable.

## Filename cleanup

- Renamed component styles, generated locale and API files, Sass entry points, and explicitly referenced tool configs to kebab-case. Updated imports and generated declarations. Documented standard tool filenames and compound extensions in AGENTS.md.
- File inventory found no naming violations after applying the documented exceptions. `pnpm check` passed with 59 tests.

## Entrypoint split

- Moved the browser entry to `src/app/entrypoint/index.ts` and separated React providers into `app.tsx`. Bootstrap coordinates initialization, mount and disposal. Platform, locale and session initialization now live in `src/app/scripts/`.
- `pnpm check` passed with 59 tests. Chrome production preview confirmed guest startup, the 404 route and the malformed-launch fallback.

## App structure cleanup

- Removed a level of layout nesting and put the home route beside router creation. Grouped catalog settings and loading in one file. Shortened startup names and scoped local identifiers.
- Regenerated the moved stylesheet declarations. The catalog tests and the full `pnpm check` passed with 59 tests.

## Interface-first TypeScript contracts

- Declared component props and other named object contracts as interfaces. Added explicit function, method and hook returns. Kept schema-derived aliases and contextually typed callbacks.
- Enforced the convention in Oxlint. Temporary fixtures confirmed that lint rejects React component wrapper types, direct object aliases and missing returns. TypeScript rejected invalid JSX and async results. The full `pnpm check` passed with 59 tests.

## Module layout and shared styles

- Grouped App and Shared implementation files below their public entry points, moved slice UI and its styles into component directories, and removed empty source directories. Kept tests alongside the code they exercise.
- Replaced inline limits, timeouts and protocol statuses with named constants at their owners. Added the built-in Oxlint magic-number rule. A fixture verified that a named timeout passes and an inline timeout fails.
- Moved global styles to `shared/styles/global.scss`. Split palette variables, reset, element defaults and Sass mixins. The production stylesheets matched the previous rules after normalizing CSS Modules class names. `pnpm check` passed with 59 tests.

## AI instruction update

- Consolidated current decisions in `AGENTS.md` and added a `CLAUDE.md` import so Codex and Claude Code share the same instructions. The current rules take precedence over superseded examples in `SPEC.md`.
- Checked instruction links, documented paths and environment comments. The full `pnpm check` passed with 59 tests.
- Merged the remaining editor-specific instructions into `AGENTS.md`, removed the old directory and its configuration references, and verified the single-line Claude Code import.

## FSD slice boundaries

- Split Home session presentation, status and recovery logic, and error formatting across `ui/`, `model/` and `lib/`. Gave the session panel a co-located stylesheet. Moved language-selection state into the Navigation model.
- Moved the session workflow into the entity model and separated reads from logout in its API. Preserved the slice entry points. Documented segment ownership.
- `pnpm check` passed with 59 tests. Normalized production CSS matched the original. Browser preview confirmed guest Home, language switching and persistence, and recovery from a 404.

## Home session grouping

- Added six tests against the existing retry rule, then grouped the hook, rule and test under `home/model/session/`. Kept the single formatting helper and its test in `lib/`.
- Documented grouping by use case within a segment. `pnpm check` passed with 65 tests.
- Gave the formatting helper and its test a purpose-named `lib/session/` folder. Updated the rule to cover a responsibility with a single implementation file. `pnpm check` passed with 65 tests again.

## Slice and segment entry points

- Applied the approved Home layout to all five slices. Added named segment entry points, grouped the Navigation model and Session model by responsibility, and updated consumers to use the correct boundary.
- Updated `AGENTS.md` and the architecture guide. Verified all five public export lists and nine internal entry points, including relative imports across segments. `pnpm check` passed with 65 tests.

## Native CLI cleanup

- Moved the API contract into the Shared API segment and replaced the generator wrapper with Orval CLI commands. Native `--outdated` detected modified, missing and obsolete output without writing. Native generation reproduced the existing output byte for byte.
- Changed the architecture command to run Steiger directly and then run the supplemental import checks. Verified that the supplemental check still rejects a deep App segment import and a cycle through dynamic import.
- `pnpm check` passed with 65 tests.

## Standard tooling only

- Made simplicity the first instruction in `AGENTS.md`. Removed the supplemental import checker, CSS declaration and locale generators, bundle checker, and the `tools/` directory.
- Moved Steiger into the main install and retained its native FSD rules. Vite uses standard SCSS Modules. i18next reads key types from the English JSON, and Valibot checks the structure of downloaded catalogs.
- Verified a frozen install, the full `pnpm check` with 65 tests, a rejected higher-layer import in Steiger, and browser smoke for SCSS Modules and both languages.

## Platform commands and subscriptions

- Added failing tests for the public dispatcher and native haptic commands before implementation. The original adapters returned no commands. Implemented the common adapter contract, including the explicit Web fallback and VK's asynchronous reply.
- Activated one runtime from App startup and moved React subscriptions to Zustand selectors. Preserved the pre-router launch capture and existing session exchange. Added regression coverage for startup retry, late adapter completion and disposal during a VK support check.
- Added the platform feature rules to `AGENTS.md` and documented the reference command in `docs/platforms.md`.
- Verified `pnpm check` with 72 tests. Browser smoke covered ordinary Web, an invalid Telegram launch and a VK launch without its host. Recorded bundle sizes and verification limits in `REPORT.md`.

## Platform class and singleton

- Reproduced the store becoming unavailable on teardown. Replaced the runtime factory and activation wrapper with one `Platform` class and one production instance. Its Zustand store survives reconnection. A disposed startup handle cannot restart or detach a later connection.
- Converted Web, Telegram and VK to concrete adapter classes. Updated agent rules and platform documentation to describe the class and the shared operation contract.
- Verified `pnpm check` with 73 tests. Browser smoke covered Web startup, the loaded script inventory and an invalid Telegram launch. Recorded bundle sizes in `REPORT.md`.

## Platform control flow

- Documented multiline braces and blank lines between independent steps in `AGENTS.md`. Applied the style to Shared platform code and App platform startup.
- Seeded locale before SDK startup and kept the credential assignment beside its provider branch. Extended the existing Telegram lifecycle case to check locale alongside the theme and session launch data.
- Ran `pnpm check` and the built-in Oxlint `curly` rule over both platform directories.

## Vite configuration restoration

- Restored common, development and production configuration files under `vite/`, including the fixed dev port, scoped CSS naming, CSS source maps and merged production CSS.
- Restored the optional compression and visual analysis commands with the maintained versions of the original tools. The analyzer runs through its CLI and writes to an isolated output directory. The container build produces gzip sidecars for Nginx to serve.
- Verified the normal build, scoped names in both modes, analyzer output and decompression of all ten sidecar pairs. Built the Docker image and verified actual gzip responses for HTML, JS, CSS and the English locale catalog. Recorded sizes in `REPORT.md`.
- Corrected the root config to select the production profile for `vite preview`. Build-only flags are read during `vite build`. Verified all three profiles and reran `pnpm check`.

## Development home

- Added a centered, browsable file tree for `pnpm dev`. Kept the production introduction, platform, locale selector and session actions.
- Added a failing test for grouping and sorting file paths, then implemented the helper in the Home slice. The focused test passed.
- Checked folder navigation and language switching in Chromium. Adjusted the small-screen layout to keep folder names intact.

## Dev server restart

- Reproduced a second Vite start failing on an occupied port. Added `kill-port 3000 --silent` before Vite and documented that the command can stop another project's server.
- Verified both startup cases on a temporary port. Restored dependencies with a frozen install after pnpm pruned the linked modules during test setup. Confirmed the original server still responded on port 3000.

## Vite profile selection

- Compared the root selector with Git and reproduced the incorrect dev selection for `vite --mode production`.
- Restored the original command and mode condition and dynamic imports. Each profile now includes the shared settings itself.
- Verified six command and mode combinations, compressed output, bundle analysis and the full project check.
