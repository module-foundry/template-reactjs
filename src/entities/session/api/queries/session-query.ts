import { queryOptions } from "@tanstack/react-query";

import { ApiError, HTTP_STATUS, type Session } from "@/shared/api";

import { clearPrivateQueries, SESSION_KEY, type SessionDependencies } from "../../model";

const SESSION_STALE_TIME_MS = 30_000;

type SessionQuery = ReturnType<
  typeof queryOptions<Session | null, Error, Session | null, typeof SESSION_KEY>
>;

export const sessionQuery = (dependencies: SessionDependencies): SessionQuery =>
  queryOptions({
    queryKey: SESSION_KEY,
    queryFn: async ({ signal }): Promise<Session | null> => {
      const previousId = dependencies.client.getQueryData<Session | null>(SESSION_KEY)
        ?.user.id;
      try {
        const session = await dependencies.read(signal);
        signal.throwIfAborted();
        if (previousId && previousId !== session?.user.id)
          await clearPrivateQueries(dependencies.client);
        return session;
      } catch (error) {
        if (
          error instanceof ApiError &&
          error.kind === "http" &&
          error.status === HTTP_STATUS.FORBIDDEN
        ) {
          signal.throwIfAborted();
          dependencies.client.setQueryData<Session | null>(SESSION_KEY, null);
          await clearPrivateQueries(dependencies.client);
        }
        throw error;
      }
    },
    staleTime: SESSION_STALE_TIME_MS,
    retry: false,
  });
