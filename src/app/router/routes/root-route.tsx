import { type ReactElement } from "react";
import { createRootRouteWithContext } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { ErrorInterception } from "@/pages/error-interception";
import { NotFound } from "@/pages/not-found";
import { type SessionDependencies } from "@/entities/session";
import { type Locale } from "@/shared/i18n";

import { RootLayout } from "../../layouts";

export interface RouterContext {
  session: SessionDependencies;
  onLocaleChange: (locale: Locale) => Promise<boolean>;
  retryPlatform: () => void;
}

export const RoutePending = (): ReactElement => {
  const { t } = useTranslation();
  return <output>{t(($) => $.app.loading)}</output>;
};

const RootComponent = (): ReactElement => {
  const { onLocaleChange, retryPlatform } = rootRoute.useRouteContext();
  return <RootLayout onLocaleChange={onLocaleChange} retryPlatform={retryPlatform} />;
};

export const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ErrorInterception,
});
