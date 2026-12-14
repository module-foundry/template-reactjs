import { StrictMode, type ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { type i18n } from "i18next";

import { SessionContext, type SessionDependencies } from "@/entities/session";

import { FatalBoundary, StartupFallback } from "../layouts";
import { type AppRouter } from "../router";

interface AppProps {
  browser: Window;
  i18n: i18n;
  session: SessionDependencies;
  router: AppRouter;
}

export const App = ({ browser, i18n, session, router }: AppProps): ReactElement => (
  <StrictMode>
    <FatalBoundary fallback={<StartupFallback browser={browser} t={i18n.t} />}>
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={session.client}>
          <SessionContext.Provider value={session}>
            <RouterProvider router={router} />
          </SessionContext.Provider>
        </QueryClientProvider>
      </I18nextProvider>
    </FatalBoundary>
  </StrictMode>
);
