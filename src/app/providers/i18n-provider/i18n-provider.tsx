import { type FC, useEffect, useState } from "react";
import { I18nextProvider } from "react-i18next";

import { bootstrapAppI18n, i18n } from "./i18n-bootstrap";

import { type I18nProviderProps } from "./i18n-provider.schema";

const I18nProvider: FC<I18nProviderProps> = ({ children }) => {
  const [ready, setReady] = useState(() => i18n.isInitialized);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      await bootstrapAppI18n();
      if (!cancelled) {
        setReady(true);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return null;
  }

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
};

export default I18nProvider;
