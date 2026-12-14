# API contract

`src/shared/api/contract/starter-api.yaml` is provisional. Set `VITE_API_ORIGIN=same-origin` for a reverse-proxied API or use the approved HTTPS API origin. See [auth](auth.md) for cookies and CSRF.

`pnpm api:generate` runs the pinned Orval CLI directly. It emits native Fetch operations and standalone Valibot schemas from the same local contract. `pnpm api:check` uses Orval's `--outdated` mode to report changed, missing and obsolete generated files without writing them. Edit the spec and config to change the output. [Orval CLI](https://orval.dev/docs/reference/cli/)

`src/shared/api/index.ts` publishes the validated API. Its wrappers validate the exchange union before dispatch and use the declared status/media type validators before returning a DTO. Fetch carries the caller's signal, limits decoded JSON responses to 32 KiB, bounds request time, redacts invalid payloads, blocks redirects and has no automatic retry. Success and error contract failures remain distinct from a validated HTTP problem. The session entity holds Query keys and reads the validated operations. Add new operations by following the wrapper in `auth-api.ts`.

The transport validates the generated schemas explicitly, including errors for operations with empty success responses. Without an API origin, Web starts as a guest. Use a running backend to exercise session flows in a browser. [Orval output reference](https://orval.dev/docs/reference/configuration/output/)
