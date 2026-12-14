import { useMutation, type UseMutationResult } from "@tanstack/react-query";

import { ApiError, HTTP_STATUS, type Session } from "@/shared/api";

import { clearPrivateQueries, SESSION_KEY, useSessionDependencies } from "../../model";

export const useLogout = (): UseMutationResult<void, Error, void> => {
  const dependencies = useSessionDependencies();
  const { client, logout } = dependencies;
  return useMutation({
    retry: false,
    networkMode: "always",
    mutationFn: async () => {
      if (!logout) throw new Error("Logout is unavailable");
      await client.cancelQueries({ queryKey: SESSION_KEY, exact: true });
      try {
        await logout();
      } catch (error) {
        if (!(
          error instanceof ApiError &&
          error.kind === "http" &&
          error.status === HTTP_STATUS.UNAUTHORIZED
        ))
          throw error;
      }
    },
    onSuccess: async () => {
      await client.cancelQueries({ queryKey: SESSION_KEY, exact: true });
      await clearPrivateQueries(client);
      client.setQueryData<Session | null>(SESSION_KEY, null);
    },
  });
};
