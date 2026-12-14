import bridge from "@vkontakte/vk-bridge";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { VkAdapter } from "./vk";

vi.mock("@vkontakte/vk-bridge", () => ({
  default: {
    send: vi.fn<typeof bridge.send>(),
    subscribe: vi.fn<typeof bridge.subscribe>(),
    supportsAsync: vi.fn<typeof bridge.supportsAsync>(),
    unsubscribe: vi.fn<typeof bridge.unsubscribe>(),
  },
}));

const METHOD = "VKWebAppTapticImpactOccurred";
const send = vi.mocked(bridge.send);
const supports = vi.mocked(bridge.supportsAsync);

beforeEach(() => {
  vi.resetAllMocks();
  send.mockResolvedValue({ result: true });
});

describe("VK haptic feedback", () => {
  it("checks support and awaits the native command", async () => {
    const controller = new AbortController();
    const adapter = await VkAdapter.start({
      signal: controller.signal,
      update: vi.fn<() => void>(),
    });
    supports.mockResolvedValue(true);
    let finish = (): void => {};
    const response = new Promise<{ result: true }>((resolve) => {
      finish = (): void => resolve({ result: true });
    });
    send.mockReturnValueOnce(response);
    const complete = vi.fn<(sent: boolean) => void>();

    const action = adapter.haptics.impact("medium").then(complete);
    await Promise.resolve();
    expect(supports).toHaveBeenCalledExactlyOnceWith(METHOD);
    expect(send).toHaveBeenLastCalledWith(METHOD, { style: "medium" });
    expect(complete).not.toHaveBeenCalled();
    finish();
    await action;
    expect(complete).toHaveBeenCalledExactlyOnceWith(true);
    controller.abort();
  });

  it("skips the native command if support is unavailable or teardown wins the check", async () => {
    const controller = new AbortController();
    const adapter = await VkAdapter.start({
      signal: controller.signal,
      update: vi.fn<() => void>(),
    });
    send.mockClear();
    supports.mockResolvedValueOnce(false);
    await expect(adapter.haptics.impact("light")).resolves.toBe(false);
    supports.mockResolvedValueOnce(true);

    const action = adapter.haptics.impact("heavy");
    controller.abort();

    await expect(action).resolves.toBe(false);
    expect(send).not.toHaveBeenCalled();
  });
});
