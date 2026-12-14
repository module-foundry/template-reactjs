import bridge from "@vkontakte/vk-bridge";
import { literal, object, optional, picklist, safeParse, unknown } from "valibot";

import { parseSafeArea, parseViewportHeight } from "../capabilities";
import {
  type BootstrapContext,
  type PlatformAdapter,
} from "../../runtime/platform-contract";

const HAPTIC_METHOD = "VKWebAppTapticImpactOccurred";

const eventSchema = object({
  detail: object({
    type: picklist(["VKWebAppUpdateConfig", "VKWebAppUpdateInsets"]),
    data: object({
      appearance: optional(picklist(["light", "dark"])),
      insets: optional(unknown()),
      viewport_height: optional(unknown()),
    }),
  }),
});
const successSchema = object({ result: literal(true) });

export class VkAdapter implements PlatformAdapter {
  readonly #signal: AbortSignal;

  private constructor(signal: AbortSignal) {
    this.#signal = signal;
  }

  readonly haptics: PlatformAdapter["haptics"] = {
    impact: async (style) => {
      const isSupported = await bridge.supportsAsync(HAPTIC_METHOD);

      if (!isSupported || this.#signal.aborted) {
        return false;
      }

      const result = await bridge.send(HAPTIC_METHOD, { style });

      if (!safeParse(successSchema, result).success) {
        throw new Error("VK haptic feedback failed");
      }

      return true;
    },
  };

  static async start({ signal, update }: BootstrapContext): Promise<VkAdapter> {
    const onUpdate = (event: unknown): void => {
      const parsed = safeParse(eventSchema, event);

      if (!parsed.success) {
        return;
      }

      const { appearance, insets, viewport_height } = parsed.output.detail.data;
      const safeArea = parseSafeArea(insets);
      const viewportHeight = parseViewportHeight(viewport_height);

      if (appearance || safeArea || viewportHeight) {
        update({
          ...(appearance ? { theme: appearance } : {}),
          ...(safeArea ? { safeArea } : {}),
          ...(viewportHeight ? { viewportHeight } : {}),
        });
      }
    };

    const unsubscribe = (): void => bridge.unsubscribe(onUpdate);

    bridge.subscribe(onUpdate);
    signal.addEventListener("abort", unsubscribe, { once: true });

    try {
      const initialized = await bridge.send("VKWebAppInit");
      signal.throwIfAborted();

      if (!safeParse(successSchema, initialized).success) {
        throw new Error("VK Bridge initialization failed");
      }
    } catch (error) {
      signal.removeEventListener("abort", unsubscribe);

      if (!signal.aborted) {
        unsubscribe();
      }

      throw error;
    }

    return new VkAdapter(signal);
  }
}
