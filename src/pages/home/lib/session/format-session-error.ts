import { type TFunction } from "i18next";

import { SessionUnavailableError } from "@/entities/session";
import { ApiError, HTTP_STATUS } from "@/shared/api";

export const formatSessionError = (t: TFunction, error: unknown): string => {
  if (error instanceof SessionUnavailableError) return t(($) => $.errors.unavailable);
  if (!(error instanceof ApiError)) return t(($) => $.errors.unknown);
  if (error.kind === "validation") {
    if (
      error.issues?.some(
        ({ path }) => path[0] === "initData" || path[0] === "launchParams",
      )
    ) {
      return t(($) => $.errors.credentialField);
    }
    return t(($) => $.errors.invalid);
  }
  if (error.kind === "network" || error.kind === "timeout")
    return t(($) => $.errors.connection);
  if (error.kind !== "http") return t(($) => $.errors.unknown);
  if (
    error.issues.some(
      ({ path }) => path.includes("initData") || path.includes("launchParams"),
    )
  ) {
    return t(($) => $.errors.credentialField);
  }
  switch (error.code) {
    case "session_expired":
      return t(($) => $.errors.unauthorized);
    case "forbidden":
      return t(($) => $.errors.forbidden);
    case "invalid_request":
      return t(($) => $.errors.invalid);
    case "rate_limited":
      return t(($) => $.errors.rateLimited);
  }
  switch (error.status) {
    case HTTP_STATUS.UNAUTHORIZED:
      return t(($) => $.errors.unauthorized);
    case HTTP_STATUS.FORBIDDEN:
      return t(($) => $.errors.forbidden);
    case HTTP_STATUS.NOT_FOUND:
      return t(($) => $.errors.notFoundResource);
    case HTTP_STATUS.TOO_MANY_REQUESTS:
      return t(($) => $.errors.rateLimited);
    default:
      return t(($) => $.errors.unknown);
  }
};
