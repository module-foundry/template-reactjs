import { describe, expect, it } from "vitest";

import { SessionUnavailableError } from "@/entities/session";
import { ApiError, HTTP_STATUS } from "@/shared/api";

import { canRetrySession } from "./can-retry-session";

describe("session read retry", () => {
  it.each([
    ["an unavailable session", new SessionUnavailableError()],
    ["a validation error", new ApiError({ kind: "validation" })],
    ["denied access", new ApiError({ kind: "http", status: HTTP_STATUS.FORBIDDEN })],
    [
      "a rate limit",
      new ApiError({ kind: "http", status: HTTP_STATUS.TOO_MANY_REQUESTS }),
    ],
  ])("hides retry after %s", (_label, error) => {
    expect(canRetrySession(error)).toBe(false);
  });

  it.each([
    ["a network error", new ApiError({ kind: "network" })],
    [
      "a service outage",
      new ApiError({ kind: "http", status: HTTP_STATUS.SERVICE_UNAVAILABLE }),
    ],
  ])("allows retry after %s", (_label, error) => {
    expect(canRetrySession(error)).toBe(true);
  });
});
