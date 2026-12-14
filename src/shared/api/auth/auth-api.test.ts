import { type InferInput } from "valibot";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { type ApiProblem } from "../generated/validation";

import { createAuthApi, type ExchangeCredentials } from "./auth-api";

const origin = "https://starter.example";
const session = {
  user: { id: "mock-user", displayName: "Mock user" },
  expiresAt: "2030-01-02T12:00:00Z",
};
const telegram = { provider: "telegram", initData: "fixture-only" } as const;

describe("auth API contract", () => {
  it("narrows credentials by provider", () => {
    expectTypeOf<Extract<ExchangeCredentials, { provider: "telegram" }>>().toEqualTypeOf<{
      provider: "telegram";
      initData: string;
    }>();
    expectTypeOf<Extract<ExchangeCredentials, { provider: "vk" }>>().toEqualTypeOf<{
      provider: "vk";
      launchParams: string;
    }>();
    expectTypeOf<InferInput<typeof ApiProblem>>().toEqualTypeOf<{
      code: string;
      issues?: { path: (string | number)[]; code: string }[];
    }>();
  });

  it("rejects malformed and surplus request fields before calling fetch", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>();
    const api = createAuthApi({ fetch, origin });
    const surplus = { ...telegram, localState: true };

    await expect(api.exchange({ ...telegram, initData: "" })).rejects.toMatchObject({
      kind: "validation",
    });
    await expect(api.exchange(surplus)).rejects.toMatchObject({ kind: "validation" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("serializes the validated body and restricts credentials and redirects", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(Response.json(session));
    const api = createAuthApi({ fetch, origin });

    await expect(api.exchange(telegram)).resolves.toEqual(session);
    expect(fetch).toHaveBeenCalledWith(
      new URL("/api/auth/exchange", origin),
      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        redirect: "error",
        body: JSON.stringify(telegram),
      }),
    );
  });

  it.each([
    [
      "invalid response schema",
      () => Response.json({ user: {}, expiresAt: "invalid" }),
      200,
    ],
    [
      "malformed JSON",
      () => new Response("{", { headers: { "content-type": "application/json" } }),
      200,
    ],
    ["wrong content type", () => new Response(JSON.stringify(session)), 200],
    ["unknown status", () => Response.json(session, { status: 201 }), 201],
    ["invalid error schema", () => Response.json({ code: false }, { status: 401 }), 401],
  ])("rejects %s as a contract error", async (_, response, status) => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(response());
    const api = createAuthApi({ fetch, origin });

    await expect(api.readSession()).rejects.toMatchObject({ kind: "contract", status });
  });

  it("rejects oversized decoded JSON before parsing it", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(Response.json({ ...session, unused: "x".repeat(32_769) }));
    const api = createAuthApi({ fetch, origin });

    await expect(api.readSession()).rejects.toMatchObject({
      kind: "contract",
      status: 200,
    });
  });

  it("retains safe structured details for a known error status", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      Response.json(
        {
          code: "unknown_code",
          message: "Unsafe upstream diagnostic",
          issues: [{ path: ["items", 0, "name"], code: "required", input: "secret" }],
        },
        { status: 400 },
      ),
    );
    const api = createAuthApi({ fetch, origin });

    await expect(api.exchange(telegram)).rejects.toMatchObject({
      kind: "http",
      status: 400,
      code: "unknown_code",
      issues: [{ path: ["items", 0, "name"], code: "required" }],
      message: "http",
    });
  });

  it("validates logout errors and handles a 204 response without a JSON body", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(Response.json({ code: "session_expired" }, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const api = createAuthApi({ fetch, origin });

    await expect(api.logout()).rejects.toMatchObject({
      kind: "http",
      status: 401,
      code: "session_expired",
    });
    await expect(api.logout()).resolves.toBeUndefined();
  });

  it("distinguishes network failure from cancellation before dispatch", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockRejectedValue(new TypeError("Offline"));
    const api = createAuthApi({ fetch, origin });

    await expect(api.readSession(AbortSignal.abort())).rejects.toMatchObject({
      kind: "abort",
    });
    expect(fetch).not.toHaveBeenCalled();
    await expect(api.readSession()).rejects.toMatchObject({ kind: "network" });
  });

  it.each(["abort", "timeout"] as const)(
    "propagates the fetch signal on %s",
    async (kind) => {
      const fetch = vi.fn<typeof globalThis.fetch>(
        (_, init) =>
          new Promise((_, reject) => {
            init?.signal?.addEventListener("abort", () => reject(init.signal?.reason), {
              once: true,
            });
          }),
      );
      const caller = new AbortController();
      const api = createAuthApi({ fetch, origin, timeoutMs: 20 });
      const request = api.readSession(caller.signal);

      if (kind === "abort") caller.abort();
      await expect(request).rejects.toMatchObject({ kind });
      expect(fetch.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    },
  );
});
