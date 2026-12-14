import { prepareLaunch } from "../launch/launch";
import { platformRuntime } from "../runtime/platform";
import {
  type PlatformAdapters,
  type PlatformConnection,
} from "../runtime/platform-contract";

import { WebAdapter } from "./web/web";

const ADAPTERS: PlatformAdapters = {
  web: new WebAdapter(),
  telegram: async (options) => {
    const { TelegramAdapter } = await import("./telegram/telegram");
    options.signal.throwIfAborted();

    return TelegramAdapter.start(options);
  },
  vk: async (options) => {
    const { VkAdapter } = await import("./vk/vk");
    options.signal.throwIfAborted();

    return VkAdapter.start(options);
  },
};

export const connectBrowserPlatform = (window: Window): PlatformConnection => {
  const { launch, url } = prepareLaunch(new URL(window.location.href));

  if (window.location.href !== url.href) {
    window.history.replaceState(window.history.state, "", url.href);
  }

  return platformRuntime.connect(launch, ADAPTERS);
};
