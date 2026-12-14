# Multiplatform React Starter

React SPA for Web, Telegram Mini Apps and VK Mini Apps. The starter includes typed code-based routes and a backend session contract. Web starts in guest mode with an empty environment.

## Start locally

Use Node.js 26.15.0 from `.nvmrc` and pnpm 12.28.0 from `package.json`.

```sh
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` forcibly stops any process listening on port 3000, including servers from other projects. Vite then opens the app at `http://localhost:3000`.

Set `VITE_API_ORIGIN` to connect a backend. See the [API contract](docs/api.md). Optional Router devtools use `VITE_ROUTER_DEVTOOLS=true` in local development.

| Command                                                     | Purpose                                              |
| ----------------------------------------------------------- | ---------------------------------------------------- |
| `pnpm check`                                                | Run the full offline quality gate after installation |
| `pnpm build` / `pnpm preview`                               | Build / serve the static production SPA              |
| `pnpm build:compress`                                       | Build with gzip and Brotli copies in `dist`          |
| `pnpm build:analyze`                                        | Write an HTML report to `build/analysis/stats.html`  |
| `pnpm api:generate` / `pnpm api:check`                      | Regenerate or verify provisional OpenAPI output      |
| `pnpm typecheck`                                            | Run the official native TypeScript compiler          |
| `pnpm lint` / `pnpm lint:styles` / `pnpm lint:architecture` | Check code, SCSS and FSD boundaries                  |
| `pnpm format` / `pnpm format:check`                         | Format or verify maintained sources                  |
| `pnpm test` / `pnpm test:watch`                             | Run Vitest in Node once or in watch mode             |

## Extend the starter

- Compose pages from lower-layer public APIs. See the [layer map and example](docs/architecture.md).
- Register a platform only in the [runtime adapter](docs/platforms.md).
- Update the [OpenAPI contract](docs/api.md) before changing HTTP requests. Read the [authentication contract](docs/auth.md) before enabling a real backend.
- Edit all translations in [the centralized locale catalogs](docs/architecture.md#localization). Use `useTranslation()` and `t(($) => $.home.title)` in UI.
- Follow [UI and styles](docs/ui.md), [TDD](docs/testing.md), [security](docs/security.md), and [performance](docs/performance.md).

## Build and host

`pnpm build` writes static files to `dist`. Configure history fallback for SPA routes, immutable caching for hashed assets, and revalidation for HTML. The Nginx container builds with compression and serves the prebuilt gzip copies when the client accepts gzip. Run `docker build -t reactjs-template .` and `docker run --rm -p 127.0.0.1:8080:80 reactjs-template`. Select and verify the hosting policy before using real credentials or an embedded frame.

`VITE_API_ORIGIN=same-origin` enables a reverse-proxied `/api/`. An explicitly configured HTTPS origin enables cross-origin cookies for that host. See [deployment security](docs/security.md). The example container returns 404 for API routes until an operator configures a backend.

MIT license.
