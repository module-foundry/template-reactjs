import { createContext, useContext } from "react";
import { type QueryClient } from "@tanstack/react-query";

import { type AuthApi, type Session } from "@/shared/api";

export interface SessionDependencies {
  client: QueryClient;
  read: (signal: AbortSignal) => Promise<Session | null>;
  logout?: AuthApi["logout"];
}

export const SessionContext = createContext<SessionDependencies | null>(null);

export const useSessionDependencies = (): SessionDependencies => {
  const dependencies = useContext(SessionContext);
  if (!dependencies) throw new Error("Session provider is missing");

  return dependencies;
};
