import { ApiError } from "./api-error";

export interface ApiTransportOptions {
  fetch: typeof globalThis.fetch;
  origin: string;
  credentials?: "same-origin" | "include";
  timeoutMs?: number;
}

type WireOperation<TResult> = (
  options: RequestInit,
  fetch: typeof globalThis.fetch,
) => Promise<TResult>;

type ResponseFormat = "json" | "empty";
type ResponseFormats = Readonly<Partial<Record<number, ResponseFormat>>>;

type Transport = <T>(
  operation: WireOperation<T>,
  formats: ResponseFormats,
  callerSignal?: AbortSignal,
) => Promise<T>;

const MAX_JSON_BYTES = 32_768;
const REQUEST_TIMEOUT_MS = 8_000;
const JSON_MEDIA_TYPE = "application/json";

export const createTransport = ({
  fetch,
  origin,
  credentials = "same-origin",
  timeoutMs = REQUEST_TIMEOUT_MS,
}: ApiTransportOptions): Transport => {
  const baseUrl = new URL(origin);

  if (
    !["https:", "http:"].includes(baseUrl.protocol) ||
    baseUrl.username ||
    baseUrl.password
  ) {
    throw new ApiError({ kind: "contract" });
  }

  return async <TResult>(
    operation: WireOperation<TResult>,
    formats: ResponseFormats,
    callerSignal?: AbortSignal,
  ): Promise<TResult> => {
    if (callerSignal?.aborted) throw new ApiError({ kind: "abort" });

    const controller = new AbortController();
    const abort = (): void => controller.abort();
    const timer = setTimeout(abort, timeoutMs);
    let status: number | undefined;

    callerSignal?.addEventListener("abort", abort, { once: true });

    const guardedFetch: typeof globalThis.fetch = async (
      input,
      options,
    ): Promise<Response> => {
      const url = typeof input === "string" ? new URL(input, baseUrl) : undefined;

      if (!url || url.origin !== baseUrl.origin || url.username || url.password) {
        throw new ApiError({ kind: "contract" });
      }

      const headers = new Headers(options?.headers);
      headers.set("Accept", JSON_MEDIA_TYPE);

      const response = await fetch(url, {
        ...options,
        cache: "no-store",
        credentials,
        headers,
        redirect: "error",
        signal: controller.signal,
      });
      status = response.status;

      const format = formats[status];
      const mediaType = response.headers
        .get("content-type")
        ?.split(";")[0]
        ?.trim()
        .toLowerCase();
      if (
        response.redirected ||
        !format ||
        (format === "json" && (mediaType !== JSON_MEDIA_TYPE || !response.body))
      ) {
        void response.body?.cancel().catch(() => {});
        throw new ApiError({ kind: "contract", status });
      }

      if (!response.body) return response;
      if (format === "empty") {
        void response.body.cancel().catch(() => {});
        throw new ApiError({ kind: "contract", status });
      }

      let bytes = 0;
      const body = response.body.pipeThrough(
        new TransformStream<Uint8Array, Uint8Array>({
          transform(chunk, stream) {
            bytes += chunk.byteLength;
            if (bytes > MAX_JSON_BYTES)
              throw new ApiError({ kind: "contract", status: response.status });
            stream.enqueue(chunk);
          },
        }),
      );
      return new Response(body, { status: response.status, headers: response.headers });
    };

    try {
      const result = await operation({ signal: controller.signal }, guardedFetch);
      controller.signal.throwIfAborted();
      return result;
    } catch (error) {
      if (callerSignal?.aborted) throw new ApiError({ kind: "abort" });
      if (controller.signal.aborted) throw new ApiError({ kind: "timeout" });
      if (error instanceof ApiError) throw error;
      if (error instanceof SyntaxError && status !== undefined) {
        throw new ApiError({ kind: "contract", status });
      }
      throw new ApiError({ kind: "network" });
    } finally {
      clearTimeout(timer);
      callerSignal?.removeEventListener("abort", abort);
    }
  };
};
