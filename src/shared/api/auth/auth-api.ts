import { safeParse, type InferInput, type InferOutput } from "valibot";

import {
  exchange,
  logout,
  readSession,
  type exchangeResponse,
  type logoutResponse,
  type readSessionResponse,
} from "../generated/client";
import {
  ApiProblem,
  ExchangeBody,
  ExchangeResponse,
  ReadSessionResponse,
} from "../generated/validation";

import { ApiError } from "../http/api-error";
import { HTTP_STATUS } from "../http/status";
import { createTransport, type ApiTransportOptions } from "../http/transport";

export type ExchangeCredentials = InferInput<typeof ExchangeBody>;
export type Session = InferOutput<typeof ReadSessionResponse>;

export interface AuthApi {
  readSession: (signal?: AbortSignal) => Promise<Session>;
  exchange: (credentials: ExchangeCredentials, signal?: AbortSignal) => Promise<Session>;
  logout: (signal?: AbortSignal) => Promise<void>;
}

const ERROR_FORMATS = {
  [HTTP_STATUS.UNAUTHORIZED]: "json",
  [HTTP_STATUS.FORBIDDEN]: "json",
  [HTTP_STATUS.TOO_MANY_REQUESTS]: "json",
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: "json",
  [HTTP_STATUS.SERVICE_UNAVAILABLE]: "json",
} as const;

const READ_FORMATS = {
  ...ERROR_FORMATS,
  [HTTP_STATUS.OK]: "json",
} as const satisfies Record<readSessionResponse["status"], "json">;

const EXCHANGE_FORMATS = {
  ...ERROR_FORMATS,
  [HTTP_STATUS.OK]: "json",
  [HTTP_STATUS.BAD_REQUEST]: "json",
} as const satisfies Record<exchangeResponse["status"], "json">;

const LOGOUT_FORMATS = {
  ...ERROR_FORMATS,
  [HTTP_STATUS.NO_CONTENT]: "empty",
} as const satisfies Record<logoutResponse["status"], "json" | "empty">;

const failResponse = (data: unknown, status: number): never => {
  const problem = safeParse(ApiProblem, data);
  if (!problem.success) throw new ApiError({ kind: "contract", status });

  throw new ApiError({
    kind: "http",
    status,
    code: problem.output.code,
    issues: problem.output.issues ?? [],
  });
};

const parseSession = (
  schema: typeof ReadSessionResponse,
  data: unknown,
  status: number,
): Session => {
  const result = safeParse(schema, data);
  if (!result.success) throw new ApiError({ kind: "contract", status });

  return result.output;
};

export const createAuthApi = (options: ApiTransportOptions): AuthApi => {
  const request = createTransport(options);

  return {
    readSession: async (signal?: AbortSignal): Promise<Session> => {
      const { data, status } = await request(readSession, READ_FORMATS, signal);
      if (status !== HTTP_STATUS.OK) failResponse(data, status);

      return parseSession(ReadSessionResponse, data, status);
    },
    exchange: async (
      credentials: ExchangeCredentials,
      signal?: AbortSignal,
    ): Promise<Session> => {
      const parsed = safeParse(ExchangeBody, credentials);
      if (!parsed.success) {
        const issues = parsed.issues.map(({ type, path }) => ({
          code: type,
          path:
            type === "strict_object"
              ? []
              : (path ?? []).flatMap(({ key }) =>
                  typeof key === "string" || typeof key === "number" ? [key] : [],
                ),
        }));
        throw new ApiError({ kind: "validation", issues });
      }

      const { data, status } = await request(
        (options, fetch) => exchange(parsed.output, options, fetch),
        EXCHANGE_FORMATS,
        signal,
      );
      if (status !== HTTP_STATUS.OK) failResponse(data, status);

      return parseSession(ExchangeResponse, data, status);
    },
    logout: async (signal?: AbortSignal): Promise<void> => {
      const { data, status } = await request(logout, LOGOUT_FORMATS, signal);
      if (status !== HTTP_STATUS.NO_CONTENT) failResponse(data, status);
    },
  };
};
