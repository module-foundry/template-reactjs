import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { WebAdapter } from "../adapters/web/web";
import { prepareLaunch, type PreparedLaunch } from "../launch/launch";
import { Platform } from "./platform";
import {
  type PlatformAdapter,
  type PlatformAdapters,
  type PlatformSnapshot,
} from "./platform-contract";

const TELEGRAM_DATA = new URLSearchParams({
  auth_date: "1700000000",
  hash: "0".repeat(64),
  user: JSON.stringify({ language_code: "en" }),
}).toString();
const TELEGRAM_PARAMS = `tgWebAppVersion=8.0&tgWebAppPlatform=web&tgWebAppData=${encodeURIComponent(TELEGRAM_DATA)}`;
const VK_PARAMS = `vk_app_id=123&vk_user_id=456&vk_platform=desktop_web&vk_future_field=x&sign=${"a".repeat(43)}`;
const web = new WebAdapter();
const prepare = (suffix = ""): PreparedLaunch =>
  prepareLaunch(new URL(`https://example.test/settings${suffix}`));

describe("platform runtime", () => {
  it("starts Web without initializing either embedded SDK", async () => {
    const telegram = vi.fn<PlatformAdapters["telegram"]>().mockResolvedValue(web);
    const vk = vi.fn<PlatformAdapters["vk"]>().mockResolvedValue(web);
    const platform = new Platform();
    const connection = platform.connect(prepare().launch, { web, telegram, vk });

    await expect(connection.start()).resolves.toBeUndefined();
    expect(platform.store.getState()).toEqual({ kind: "web", capabilities: {} });
    expect(telegram).not.toHaveBeenCalled();
    expect(vk).not.toHaveBeenCalled();
    connection.dispose();
  });

  it("starts once, keeps credentials out of the live snapshot, and cleans up on dispose", async () => {
    const remove = vi.fn<() => void>();
    const bootstrap = vi.fn<PlatformAdapters["telegram"]>(({ signal, update }) => {
      signal.addEventListener("abort", remove, { once: true });
      update({ theme: "dark" });
      return Promise.resolve(web);
    });
    const platform = new Platform();
    const connection = platform.connect(prepare(`#${TELEGRAM_PARAMS}`).launch, {
      web,
      telegram: bootstrap,
      vk: vi.fn<PlatformAdapters["vk"]>(),
    });
    const listener = vi.fn<() => void>();
    const unsubscribe = platform.store.subscribe(listener);

    const first = connection.start();
    expect(connection.start()).toBe(first);
    await expect(first).resolves.toEqual({
      provider: "telegram",
      initData: TELEGRAM_DATA,
    });
    expect(platform.store.getState()).toEqual({
      kind: "telegram",
      capabilities: { locale: "en", theme: "dark" },
    });
    expect(bootstrap).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalled();
    unsubscribe();

    connection.dispose();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("resets after a failed handshake so retry can initialize successfully", async () => {
    let attempts = 0;
    const bootstrap = vi.fn<PlatformAdapters["vk"]>(() => {
      attempts += 1;

      if (attempts === 1) {
        return Promise.reject(new Error("Host response failed"));
      }

      return Promise.resolve(web);
    });
    const platform = new Platform();
    const connection = platform.connect(prepare(`?${VK_PARAMS}`).launch, {
      web,
      telegram: vi.fn<PlatformAdapters["telegram"]>(),
      vk: bootstrap,
    });

    await expect(connection.start()).rejects.toMatchObject({ reason: "unavailable" });
    expect(platform.store.getState()).toEqual({ kind: "error", reason: "unavailable" });
    await expect(connection.start()).resolves.toEqual({
      provider: "vk",
      launchParams: VK_PARAMS,
    });
    expect(platform.store.getState()).toEqual({ kind: "vk", capabilities: {} });
    connection.dispose();
  });

  it("times out and ignores adapters and capability updates from the failed attempt", async () => {
    vi.useFakeTimers();

    try {
      const remove = vi.fn<() => void>();
      const impact = vi
        .fn<PlatformAdapter["haptics"]["impact"]>()
        .mockResolvedValue(true);
      const bootstrap = vi.fn<PlatformAdapters["telegram"]>(
        async ({ signal, update }) => {
          signal.addEventListener("abort", remove, { once: true });
          setTimeout(() => update({ theme: "dark" }), 20);
          await new Promise<void>((resolve) => setTimeout(resolve, 20));
          return { haptics: { impact } };
        },
      );
      const platform = new Platform();
      const connection = platform.connect(
        prepare(`#${TELEGRAM_PARAMS}`).launch,
        { web, telegram: bootstrap, vk: vi.fn<PlatformAdapters["vk"]>() },
        10,
      );
      await Promise.all([
        expect(connection.start()).rejects.toMatchObject({ reason: "timeout" }),
        vi.advanceTimersByTimeAsync(20),
      ]);
      expect(platform.store.getState()).toEqual({ kind: "error", reason: "timeout" });
      await expect(platform.haptics.impact("light")).resolves.toBe(false);
      expect(impact).not.toHaveBeenCalled();
      expect(remove).toHaveBeenCalledTimes(1);
      connection.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it("exposes a narrow reading contract without credentials", () => {
    expectTypeOf<Extract<PlatformSnapshot, { kind: "telegram" }>>().toEqualTypeOf<{
      kind: "telegram";
      capabilities: Extract<PlatformSnapshot, { kind: "web" }>["capabilities"];
    }>();
    expectTypeOf<Extract<PlatformSnapshot, { kind: "telegram" }>>().not.toHaveProperty(
      "initData",
    );
    expectTypeOf<Extract<PlatformSnapshot, { kind: "vk" }>>().not.toHaveProperty(
      "launchParams",
    );
  });
});
