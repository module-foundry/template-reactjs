import styles from "./root-layout.module.scss";

import { lazy, Suspense, type CSSProperties, type ReactElement } from "react";
import { Outlet } from "@tanstack/react-router";
import clsx from "clsx";
import { useTranslation } from "react-i18next";

import { type Locale } from "@/shared/i18n";
import { usePlatform, type PlatformCapabilities } from "@/shared/platform";

import { Navigation } from "@/widgets/navigation";

const RouterDevtools =
  import.meta.env.DEV && import.meta.env.VITE_ROUTER_DEVTOOLS === "true"
    ? lazy(async () => {
        const { TanStackRouterDevtools } =
          await import("@tanstack/react-router-devtools");
        return { default: TanStackRouterDevtools };
      })
    : null;

interface PlatformStyle extends CSSProperties {
  "--inset-top"?: string;
  "--inset-right"?: string;
  "--inset-bottom"?: string;
  "--inset-left"?: string;
  "--viewport-height"?: string;
}

const platformStyle = (capabilities: PlatformCapabilities): PlatformStyle => {
  const { safeArea, viewportHeight } = capabilities;
  return {
    ...(safeArea && {
      "--inset-top": `${safeArea.top}px`,
      "--inset-right": `${safeArea.right}px`,
      "--inset-bottom": `${safeArea.bottom}px`,
      "--inset-left": `${safeArea.left}px`,
    }),
    ...(viewportHeight !== undefined && { "--viewport-height": `${viewportHeight}px` }),
  };
};

interface RootLayoutProps {
  onLocaleChange: (locale: Locale) => Promise<boolean>;
  retryPlatform: () => void;
}

export const RootLayout = ({
  onLocaleChange,
  retryPlatform,
}: RootLayoutProps): ReactElement => {
  const { t } = useTranslation();
  const platform = usePlatform((state) => state);

  return (
    <div
      className={clsx(styles.root, import.meta.env.DEV && styles.dev)}
      style={
        "capabilities" in platform ? platformStyle(platform.capabilities) : undefined
      }
    >
      <header className={styles.header}>
        <div className={styles.content}>
          <Navigation onLocaleChange={onLocaleChange} />
        </div>
      </header>
      <main
        className={clsx(styles.content, styles.main)}
        aria-busy={platform.kind === "pending"}
      >
        {platform.kind === "pending" ? (
          <output>{t(($) => $.app.loading)}</output>
        ) : platform.kind === "error" ? (
          <>
            <h1>{t(($) => $.app.startupError)}</h1>
            <p>{t(($) => $.app.launchError)}</p>
            {platform.reason !== "invalid-launch" &&
              platform.reason !== "ambiguous-launch" && (
                <button type="button" onClick={retryPlatform}>
                  {t(($) => $.app.retry)}
                </button>
              )}
          </>
        ) : (
          <Outlet />
        )}
      </main>
      <footer className={styles.footer}>
        <div className={styles.content}>{t(($) => $.app.footer)}</div>
      </footer>
      {RouterDevtools && (
        <Suspense>
          <RouterDevtools />
        </Suspense>
      )}
    </div>
  );
};
