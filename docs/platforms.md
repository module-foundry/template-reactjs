# Platforms

One `Platform` instance owns the selected adapter, Zustand store and startup lifecycle. `app/scripts/platform` connects it with `connectBrowserPlatform(window)` before React mounts. This captures launch inputs and removes reserved fields with history replacement before Router initializes. Web needs no SDK. Recognized incomplete or conflicting evidence produces a platform error. Unrelated query fields and anchors remain available for routing.

- **Telegram** reads raw launch data from the fragment and uses low-level [TMA bridge events](https://docs.telegram-mini-apps.com/packages/legacy/tma-js-bridge/events). The adapter follows the [Telegram Mini Apps protocol](https://core.telegram.org/bots/webapps#initializing-mini-apps). SDK launch-retrieval helpers with persistence are avoided. Some valid launches lack exchange credentials.
- **VK** checks the [signed launch fields](https://github.com/VKCOM/vk-apps-launch-params), then waits for initialization through [VK Bridge](https://github.com/VKCOM/vk-bridge). An iframe alone is ordinary Web. The bridge can still finish a host dispatch after the client's timeout.
- Both SDKs load through selected dynamic imports. The runtime deduplicates attempts, bounds the startup wait to five seconds, and clears the selected adapter and subscriptions on disposal. A failed adapter cannot publish state or serve commands.

## Using platform features

Import the `platform` instance and `usePlatform` from `@/shared/platform`. `usePlatform((state) => state.kind)` subscribes to the instance's store. Selectors can narrow the snapshot by `kind` before reading capabilities. The shell uses safe-area and viewport values with CSS fallbacks. App initialization passes launch credentials directly to the session exchange. UI reads backend auth through `useSession()`.

Use `await platform.haptics.impact("light")` from an interaction handler. Styles are `light`, `medium` and `heavy`. The result is `true` after Telegram dispatch or a successful VK reply. Web and hosts without support return `false`, as do calls before the adapter becomes ready. SDK failures reject the promise. These outcomes describe the SDK call. The device decides whether to play haptics.

## Extending the contract

Add the named operation to `PlatformAdapter`, delegate it from `Platform` and implement it in `WebAdapter`, `TelegramAdapter` and `VkAdapter`. Define the unsupported result and what success confirms. Use the native support check and map request arguments and results inside each adapter. Publish validated subscription data to the platform store and detach the listeners on disposal. Test the dispatch and fallback in all three adapters with SDK boundaries mocked in tests. Verify on the actual hosts before claiming live support.

To add an adapter, extend the union and detection in `shared/platform`, add the adapter under `adapters/<name>`, and register its lazy import in `browser.ts`. Define a backend exchange variant only for a supported auth protocol. Add tests for incomplete, ambiguous, timed-out, and ordinary Web starts. Verify a live client before claiming host support.
