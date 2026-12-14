# Performance

Web startup consists of the HTML entry, the lazy Home route, and their transitive static imports and styles. Use Vite's production build output to inspect chunk sizes. Use the browser Network panel to see which chunks the entry path requests and to measure transfer sizes.

Platform SDK chunks load only after platform selection and the Home chunk has no embedded dependency. React retains local state, Query retains validated session data, and the shell uses scoped layout capability updates. `vite/` contains the common, development and production settings. Development SCSS Modules use readable scoped names and CSS source maps. Production uses compact names and one stylesheet, with Vite's Oxc JS and Lightning CSS minification. The configured floor is Chromium/Edge 116, Firefox 124, and Safari 17.4. It is an explicit modern Web and WebView target, with real host client verification pending. [Vite target configuration](https://v8.vite.dev/config/build-options#build-target) · [Telegram client debugging](https://core.telegram.org/bots/webapps#debug-mode-for-mini-apps)

The starter has no CPU-heavy path requiring a worker. First measure main-thread tasks over 50 ms, parse/validation costs and peak representative inputs. Prefer bounded inputs, simpler algorithms and pagination. Consider a lazy module worker for sustained CPU-bound parsing, filtering or transforms once measured. Benchmark end-to-end latency and clone costs. Add validated messages, cancellation, a bounded concurrency model and cleanup, and keep credentials out of messages. Use the backend for big operations needing server data or access controls.

Use `pnpm build:analyze` for the local HTML report at `build/analysis/stats.html`. The analyzer's build is isolated from `dist` because it enables source maps for size attribution.

Serve static hashed assets with immutable caching and HTML with revalidation. `pnpm build:compress` emits `.gz` and `.br` copies alongside the originals. Nginx serves the gzip copies with `gzip_static`, and its gzip filter covers compressible files without a sidecar. A Brotli-capable host can serve the `.br` files. Verify `Content-Encoding` on actual responses. [Nginx static gzip](https://nginx.org/en/docs/http/ngx_http_gzip_static_module.html)

Use the tested device and host matrix for launch and interaction measurements. Local Chrome data is synthetic. Real-user goals on a production host are p75 LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1.
