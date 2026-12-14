# Authentication and session ownership

The client captures Telegram raw `initData` from the launch fragment or signed VK launch fields from the query. Platform detection and SDK success provide runtime context. The backend decides identity.

| Request                   | Result                                                                                               |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `POST /api/auth/exchange` | Validate the provider payload and set a backend session cookie. Return a validated session document. |
| `GET /api/auth/session`   | Return current session or structured `401`.                                                          |
| `POST /api/auth/logout`   | End the session and return `204`.                                                                    |

Bootstrap attempts exchange once. If the result is uncertain, read session state before any new authentication attempt. Reloading an already-sanitized URL lacks the original launcher evidence. Reopen from the trusted platform to get a new launch. Web without an API stays guest. An incomplete embedded launch with a configured backend can restore an existing session using its cookie.

## Backend requirements

- Verify [Telegram raw init data](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app) with the correct bot configuration, official algorithm, constant-time comparison, an `auth_date` allowance, and replay controls. Use only independently validated fields.
- Verify [VK launch signatures](https://github.com/VKCOM/vk-apps-launch-params), expected app ID and timestamp when provided. Enforce freshness and one-time use where the provider contract permits. Derive identity only from the signed subset.
- Bind provider and app scope into identity. Account linking requires an explicit authenticated flow. Rotate the session at exchange, revoke it at logout, enforce expiry and object-level access, and rate-limit auth endpoints.
- Prefer backend-managed `HttpOnly; Secure` cookies. Select `SameSite` for deployment and test embedded third-party and partitioned-cookie policies on actual clients. If cookie policy prevents sessions, choose a provider-supported strategy server-side.
- Verify exact allowed request `Origin` on both POST operations and fail closed on absent or mismatched origins, or adopt a documented server-bound CSRF token contract. Apply protection to bodyless logout too. CORS controls response access. For a configured cross-origin API, use explicit credentialed CORS for the exact app origins and appropriate preflight handling.
- Use structured codes, `Cache-Control: no-store`, and redacted observability. Never log request bodies for exchange, raw query/referrer for VK launch, cookies, or user PII.

Live Telegram, VK and backend acceptance require their hosted clients, credentials, and a backend integration.
