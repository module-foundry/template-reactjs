import { createRoot } from "react-dom/client";

import { StartupFallback } from "../layouts";
import { createAppRouter } from "../router";
import { initLanguage, initPlatform, initSession } from "../scripts";

import { App } from "./app";

export const bootstrap = async (browser: Window, mount: HTMLElement): Promise<void> => {
  const root = createRoot(mount, { onUncaughtError: () => {}, onCaughtError: () => {} });
  let active = true;
  let dispose: (() => void) | undefined;

  import.meta.hot?.dispose(() => {
    active = false;
    root.unmount();
    dispose?.();
  });

  try {
    const platform = initPlatform(browser);
    dispose = platform.dispose;
    const language = await initLanguage(browser);
    if (!active) return;

    const session = initSession(browser, platform.readLaunch);
    dispose = () => {
      session.client.clear();
      platform.dispose();
    };

    const router = createAppRouter({
      session,
      onLocaleChange: language.select,
      retryPlatform: platform.connectLocale(language.applyLocale),
    });
    root.render(
      <App browser={browser} i18n={language.i18n} session={session} router={router} />,
    );
  } catch {
    if (!active) return;
    dispose?.();
    dispose = undefined;
    root.render(<StartupFallback browser={browser} />);
  }
};
