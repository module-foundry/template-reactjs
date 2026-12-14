import {
  createPostEvent,
  supports,
  type isIframe,
  type on,
  type request2,
} from "@tma.js/bridge";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TelegramAdapter } from "./telegram";

vi.mock("@tma.js/bridge", () => ({
  createPostEvent: vi.fn<typeof createPostEvent>(),
  isIframe: vi.fn<typeof isIframe>(() => false),
  on: vi.fn<typeof on>(() => vi.fn<() => void>()),
  request2: vi.fn<typeof request2>(),
  supports: vi.fn<typeof supports>(),
}));

const VERSION = "8.0";
const EVENT = "web_app_trigger_haptic_feedback";
const postEvent = vi.fn<(method: string, params?: unknown) => void>();

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createPostEvent).mockReturnValue(postEvent);
});

describe("Telegram haptic feedback", () => {
  it("posts the native event with the requested impact style", async () => {
    vi.mocked(supports).mockReturnValue(true);
    const controller = new AbortController();
    const adapter = await TelegramAdapter.start({
      version: VERSION,
      signal: controller.signal,
      update: vi.fn<() => void>(),
    });

    await expect(adapter.haptics.impact("heavy")).resolves.toBe(true);
    expect(supports).toHaveBeenCalledWith(EVENT, VERSION);
    expect(postEvent).toHaveBeenCalledWith(EVENT, {
      type: "impact",
      impact_style: "heavy",
    });
    controller.abort();
  });

  it("returns false without posting if the client's version lacks the method", async () => {
    vi.mocked(supports).mockReturnValue(false);
    const controller = new AbortController();
    const adapter = await TelegramAdapter.start({
      version: VERSION,
      signal: controller.signal,
      update: vi.fn<() => void>(),
    });
    postEvent.mockClear();

    await expect(adapter.haptics.impact("light")).resolves.toBe(false);
    expect(postEvent).not.toHaveBeenCalled();
    controller.abort();
  });
});
