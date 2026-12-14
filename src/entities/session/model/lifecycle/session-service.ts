import { ApiError, HTTP_STATUS, type AuthApi, type Session } from "@/shared/api";
import { type LaunchCredentials, type PlatformKind } from "@/shared/platform";

export class SessionUnavailableError extends Error {
  constructor() {
    super("Session exchange is unavailable");
    this.name = "SessionUnavailableError";
  }
}

export interface SessionLaunch {
  kind: PlatformKind;
  credentials?: LaunchCredentials;
}

interface SessionService {
  read: (signal: AbortSignal) => Promise<Session | null>;
}

export const createSessionService = (
  api: Pick<AuthApi, "readSession" | "exchange"> | undefined,
  getLaunch: () => Promise<SessionLaunch>,
): SessionService => {
  let stage: "initial" | "unverified-embedded" | "ready" = "initial";

  const read = async (signal: AbortSignal): Promise<Session | null> => {
    if (stage === "initial") {
      const launch = await getLaunch();
      signal.throwIfAborted();
      if (stage === "initial") {
        stage = launch.kind === "web" ? "ready" : "unverified-embedded";
        if (launch.kind !== "web" && api && launch.credentials) {
          const session = await api.exchange(launch.credentials, signal);
          stage = "ready";
          return session;
        }
      }
    }

    if (!api) {
      if (stage === "unverified-embedded") throw new SessionUnavailableError();
      return null;
    }
    try {
      const session = await api.readSession(signal);
      stage = "ready";
      return session;
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.kind === "http" &&
        error.status === HTTP_STATUS.UNAUTHORIZED
      ) {
        if (stage === "unverified-embedded") throw new SessionUnavailableError();
        return null;
      }
      throw error;
    }
  };

  return { read };
};
