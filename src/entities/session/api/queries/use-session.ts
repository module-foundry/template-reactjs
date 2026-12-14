import { useQuery, type UseQueryResult } from "@tanstack/react-query";

import { type Session } from "@/shared/api";

import { useSessionDependencies } from "../../model";
import { sessionQuery } from "./session-query";

interface SessionStatus {
  readonly query: UseQueryResult<Session | null>;
  readonly canLogout: boolean;
}

export const useSession = (): SessionStatus => {
  const dependencies = useSessionDependencies();
  const query = useQuery(sessionQuery(dependencies));
  return {
    query,
    canLogout: Boolean(dependencies.logout),
  };
};
