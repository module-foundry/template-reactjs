import { QueryClient } from "@tanstack/react-query";

import {
  createSessionService,
  type SessionDependencies,
  type SessionLaunch,
} from "@/entities/session";
import { createAuthApi } from "@/shared/api";
import { readConfig } from "@/shared/config";

export const initSession = (
  browser: Window,
  readLaunch: () => Promise<SessionLaunch>,
): SessionDependencies => {
  const { origin } = browser.location;
  const { apiOrigin } = readConfig(
    import.meta.env.VITE_API_ORIGIN,
    origin,
    import.meta.env.DEV,
  );
  const api = apiOrigin
    ? createAuthApi({
        origin: apiOrigin,
        fetch: browser.fetch.bind(browser),
        credentials: apiOrigin === origin ? "same-origin" : "include",
      })
    : undefined;

  return {
    client: new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    }),
    read: createSessionService(api, readLaunch).read,
    ...(api && { logout: api.logout }),
  };
};
