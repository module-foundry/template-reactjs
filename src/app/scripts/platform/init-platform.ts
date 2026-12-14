import { type SessionLaunch } from "@/entities/session";
import { connectBrowserPlatform } from "@/shared/platform";

interface PlatformSetup {
  dispose: () => void;
  readLaunch: () => Promise<SessionLaunch>;
  connectLocale: (
    applyLocale: (locale: string | undefined) => Promise<void>,
  ) => () => void;
}

export const initPlatform = (browser: Window): PlatformSetup => {
  const { start, getSnapshot, dispose } = connectBrowserPlatform(browser);
  const initial = start();
  void initial.catch(() => {});

  const readLaunch = async (): Promise<SessionLaunch> => {
    const credentials = await start();
    const state = getSnapshot();

    if (state.kind === "pending" || state.kind === "error") {
      throw new Error("Platform unavailable");
    }

    return { kind: state.kind, ...(credentials && { credentials }) };
  };

  const connectLocale: PlatformSetup["connectLocale"] = (applyLocale) => {
    const syncLocale = async (startup: typeof initial): Promise<void> => {
      await startup;
      const state = getSnapshot();

      if ("capabilities" in state) {
        await applyLocale(state.capabilities.locale);
      }
    };

    void syncLocale(initial).catch(() => {});

    return () => {
      void syncLocale(start()).catch(() => {});
    };
  };

  return { dispose, readLaunch, connectLocale };
};
