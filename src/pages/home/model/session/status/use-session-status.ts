import { useLogout, useSession } from "@/entities/session";
import { type Session } from "@/shared/api";

import { canRetrySession } from "../retry/can-retry-session";

interface ReadFailure {
  reason: Error;
  stale: boolean;
  canRetry: boolean;
}

interface SessionStatus {
  session: Session | null | undefined;
  busy: boolean;
  loading: boolean;
  paused: boolean;
  failure: ReadFailure | null;
  logout: {
    available: boolean;
    pending: boolean;
    failed: boolean;
    submit: () => void;
  };
  recheck: () => void;
}

export const useSessionStatus = (): SessionStatus => {
  const { query, canLogout } = useSession();
  const logout = useLogout();
  const session = query.data;
  const failure = query.isError
    ? {
        reason: query.error,
        stale: query.isRefetchError && Boolean(session),
        canRetry: canRetrySession(query.error) && !logout.isError,
      }
    : null;

  const recheck = (): void => {
    logout.reset();
    void query.refetch();
  };

  return {
    session,
    busy: query.isFetching || logout.isPending,
    loading: query.isLoading,
    paused: query.isPaused,
    failure,
    logout: {
      available: canLogout && !logout.isError,
      pending: logout.isPending,
      failed: logout.isError,
      submit: (): void => {
        logout.mutate();
      },
    },
    recheck,
  };
};
