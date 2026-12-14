import { SessionUnavailableError } from "@/entities/session";
import { ApiError, HTTP_STATUS } from "@/shared/api";

export const canRetrySession = (error: Error): boolean => {
  if (error instanceof SessionUnavailableError) return false;
  if (!(error instanceof ApiError)) return true;

  return (
    error.kind !== "validation" &&
    error.status !== HTTP_STATUS.FORBIDDEN &&
    error.status !== HTTP_STATUS.TOO_MANY_REQUESTS
  );
};
