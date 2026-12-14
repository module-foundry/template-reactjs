# Security baseline

The SPA treats the URL, SDK events and HTTP responses as untrusted. Platform shape validation establishes runtime compatibility. Backend endpoints establish identity and access. Validate those requests again on the server and check object permissions per operation.

- React escapes displayed text. Keep untrusted HTML, executable URL schemes and remote input scripts outside the app. Review new postMessage receivers for origin, source and payload checks. Follow the supported SDK protocol within its owning adapter.
- Backend selection requires an explicitly configured HTTPS origin or a same-origin reverse proxy. Loopback HTTP is available for development. Transport rejects redirects, bounds time and response size, checks media type/status, and redacts raw payloads before constructing normalized errors.
- Leave credentials in app memory for bootstrap and pass them only to the configured backend. Persist language preference only. Configure ingress, reverse-proxy, analytics and error logs to omit raw query URLs, Referer values, cookies and body content. VK query fields reach the host before the SPA can scrub them. The example NGINX app turns off request access logging.
- The backend controls cookies, CSRF, signatures, replay and authorization. See [authentication](auth.md). Worker messages, if a worker is introduced, require their own schema and a bounded lifecycle. Keep credentials out of the worker.
- Install from frozen lockfiles, allow only required native builds, and audit runtime and development dependencies independently. Review advisory applicability and deployment topology even when npm audit returns zero.

## Example HTTPS headers

The Web profile assumes self-hosted assets, same-origin API, and no frames. Apply at the HTTP layer and verify the final production response.

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; worker-src 'none'; frame-ancestors 'none'
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=31536000
```

For an embedded deployment, replace `frame-ancestors 'none'` with the exact host origins confirmed for the integration, such as `https://web.telegram.org` for a Telegram Web host or `https://vk.com` for a VK host. Verify nested frames and WebView behavior before enforcing a profile. Avoid a global X-Frame-Options restriction on embedded deployments. Add the exact origins of any cross-origin API or locale catalog directory to `connect-src`. Locale downloads omit cookies and referrer information. Start with report-only when validating a chosen host and redact any telemetry. Apply HSTS only on the intended HTTPS host after verification.

Development Vite HMR, CSS injection and opt-in devtools use a distinct loopback policy. Keep production source maps and Vite metadata out of public serving. The demo NGINX config includes basic headers and SPA routing. The HTTPS CSP profiles are deployment examples. [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)
