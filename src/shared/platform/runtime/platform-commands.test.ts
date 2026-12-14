import { describe, expect, it, vi } from "vitest";

import { WebAdapter } from "../adapters/web/web";
import { Platform } from "./platform";
import { type PlatformAdapter, type PlatformAdapters } from "./platform-contract";

const WEB = { kind: "web" } as const;
const TELEGRAM = { kind: "telegram", version: "8.0" } as const;
const VK_PARAMS = "vk_app_id=123&vk_user_id=456";
const web = new WebAdapter();

describe("active platform", () => {
  it("keeps one store through teardown and a new startup", async () => {
    const adapters: PlatformAdapters = {
      web,
      telegram: vi.fn<PlatformAdapters["telegram"]>(),
      vk: vi.fn<PlatformAdapters["vk"]>(),
    };
    const platform = new Platform();
    const store = platform.store;
    const first = platform.connect(WEB, adapters);

    await first.start();
    first.dispose();
    expect(platform.store).toBe(store);
    expect(store.getState()).toEqual({ kind: "pending" });

    const next = platform.connect(WEB, adapters);
    try {
      await next.start();
      first.dispose();
      await expect(first.start()).rejects.toMatchObject({ reason: "unavailable" });
      expect(platform.store).toBe(store);
      expect(store.getState().kind).toBe("web");
    } finally {
      next.dispose();
    }
  });

  it("returns false on Web and while no platform is ready", async () => {
    const platform = new Platform();
    await expect(platform.haptics.impact("light")).resolves.toBe(false);

    const connection = platform.connect(WEB, {
      web,
      telegram: vi.fn<PlatformAdapters["telegram"]>(),
      vk: vi.fn<PlatformAdapters["vk"]>(),
    });
    try {
      await expect(platform.haptics.impact("light")).resolves.toBe(false);
      await connection.start();
      expect(connection.getSnapshot().kind).toBe("web");
      await expect(platform.haptics.impact("light")).resolves.toBe(false);
    } finally {
      connection.dispose();
    }
  });

  it("dispatches only to the selected adapter and releases it on disposal", async () => {
    const impact = vi.fn<PlatformAdapter["haptics"]["impact"]>().mockResolvedValue(true);
    const telegram = vi
      .fn<PlatformAdapters["telegram"]>()
      .mockResolvedValue({ haptics: { impact } });
    const vk = vi.fn<PlatformAdapters["vk"]>();
    const platform = new Platform();
    const connection = platform.connect(TELEGRAM, { web, telegram, vk });

    try {
      await connection.start();
      await expect(platform.haptics.impact("heavy")).resolves.toBe(true);
      expect(impact).toHaveBeenCalledExactlyOnceWith("heavy");
      expect(vk).not.toHaveBeenCalled();
    } finally {
      connection.dispose();
    }

    await expect(platform.haptics.impact("light")).resolves.toBe(false);
    expect(impact).toHaveBeenCalledTimes(1);
  });

  it("activates commands after a successful retry and propagates command failures", async () => {
    const error = new Error("Host rejected the command");
    const impact = vi.fn<PlatformAdapter["haptics"]["impact"]>().mockRejectedValue(error);
    const vk = vi
      .fn<PlatformAdapters["vk"]>()
      .mockRejectedValueOnce(new Error("Startup failed"));
    vk.mockResolvedValueOnce({ haptics: { impact } });
    const platform = new Platform();
    const connection = platform.connect(
      { kind: "vk", launchParams: VK_PARAMS },
      { web, telegram: vi.fn<PlatformAdapters["telegram"]>(), vk },
    );

    try {
      await expect(connection.start()).rejects.toMatchObject({ reason: "unavailable" });
      await expect(platform.haptics.impact("medium")).resolves.toBe(false);
      await expect(connection.start()).resolves.toEqual({
        provider: "vk",
        launchParams: VK_PARAMS,
      });
      await expect(platform.haptics.impact("medium")).rejects.toBe(error);
      expect(connection.getSnapshot().kind).toBe("vk");
      expect(impact).toHaveBeenCalledExactlyOnceWith("medium");
    } finally {
      connection.dispose();
    }
  });
});
