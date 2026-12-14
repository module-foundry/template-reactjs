import { createPostEvent, isIframe, on, request2, supports } from "@tma.js/bridge";
import { object, optional, safeParse, string } from "valibot";

import { parseSafeArea, parseViewportHeight } from "../capabilities";
import {
  type PlatformAdapter,
  type PlatformCapabilities,
  type TelegramBootstrapContext,
} from "../../runtime/platform-contract";

const RGB_HEX_PATTERN = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const HEX_RADIX = 16;
const LUMINANCE_WEIGHTS = { RED: 299, GREEN: 587, BLUE: 114 } as const;
const DARK_LUMINANCE_THRESHOLD = 120_000;
const HAPTIC_EVENT = "web_app_trigger_haptic_feedback";

const themeSchema = object({ theme_params: object({ bg_color: optional(string()) }) });

const normalizeTheme = (event: unknown): PlatformCapabilities["theme"] => {
  const parsed = safeParse(themeSchema, event);

  if (!parsed.success || !parsed.output.theme_params.bg_color) {
    return undefined;
  }

  const [, red, green, blue] =
    RGB_HEX_PATTERN.exec(parsed.output.theme_params.bg_color) ?? [];

  if (!red || !green || !blue) {
    return undefined;
  }

  const luminance =
    Number.parseInt(red, HEX_RADIX) * LUMINANCE_WEIGHTS.RED +
    Number.parseInt(green, HEX_RADIX) * LUMINANCE_WEIGHTS.GREEN +
    Number.parseInt(blue, HEX_RADIX) * LUMINANCE_WEIGHTS.BLUE;

  return luminance < DARK_LUMINANCE_THRESHOLD ? "dark" : "light";
};

export class TelegramAdapter implements PlatformAdapter {
  readonly #signal: AbortSignal;
  readonly #version: string;
  readonly #postEvent: ReturnType<typeof createPostEvent>;

  private constructor(version: string, signal: AbortSignal) {
    this.#version = version;
    this.#signal = signal;
    this.#postEvent = createPostEvent(version);
  }

  readonly haptics: PlatformAdapter["haptics"] = {
    impact: async (style) => {
      if (this.#signal.aborted || !supports(HAPTIC_EVENT, this.#version)) {
        return false;
      }

      this.#postEvent(HAPTIC_EVENT, { type: "impact", impact_style: style });

      return true;
    },
  };

  static async start({
    version,
    signal,
    update,
  }: TelegramBootstrapContext): Promise<TelegramAdapter> {
    const adapter = new TelegramAdapter(version, signal);
    await adapter.#init(update);

    return adapter;
  }

  async #init(update: TelegramBootstrapContext["update"]): Promise<void> {
    const signal = this.#signal;
    const postEvent = this.#postEvent;

    const unsubscribe = on("*", ({ name, payload }) => {
      if (name === "theme_changed") {
        const theme = normalizeTheme(payload);

        if (theme) {
          update({ theme });
        }
      }

      if (name === "viewport_changed" && payload.is_state_stable) {
        const viewportHeight = parseViewportHeight(payload.height);

        if (viewportHeight) {
          update({ viewportHeight });
        }
      }

      if (name === "safe_area_changed") {
        const safeArea = parseSafeArea(payload);

        if (safeArea) {
          update({ safeArea });
        }
      }
    });

    signal.addEventListener("abort", unsubscribe, { once: true });

    try {
      if (isIframe()) {
        postEvent("iframe_ready");
      }

      await request2("web_app_request_theme", "theme_changed", {
        abortSignal: signal,
        postEvent,
      });
      signal.throwIfAborted();

      postEvent("web_app_ready");
      postEvent("web_app_request_viewport");

      if (supports("web_app_request_safe_area", this.#version)) {
        postEvent("web_app_request_safe_area");
      }
    } catch (error) {
      signal.removeEventListener("abort", unsubscribe);

      if (!signal.aborted) {
        unsubscribe();
      }

      throw error;
    }
  }
}
