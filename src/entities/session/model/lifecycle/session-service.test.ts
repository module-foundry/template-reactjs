import { describe, expect, it, vi } from "vitest";

import { ApiError, type AuthApi } from "@/shared/api";

import { createSessionService } from "./session-service";

const session = {
  user: { id: "fixture-user", displayName: "Fixture" },
  expiresAt: "2030-01-01T00:00:00Z",
};
const launch = { provider: "telegram", initData: "fixture" } as const;

describe("session service", () => {
  it("gets the identity from the backend and exchanges launch data only once", async () => {
    const controller = new AbortController();
    const api = {
      exchange: vi.fn<AuthApi["exchange"]>(async () => session),
      readSession: vi.fn<AuthApi["readSession"]>(async () => session),
    };
    const service = createSessionService(api, async () => ({
      kind: "telegram",
      credentials: launch,
    }));

    await expect(service.read(controller.signal)).resolves.toEqual(session);
    expect(api.exchange).toHaveBeenCalledExactlyOnceWith(launch, controller.signal);
    expect(api.readSession).not.toHaveBeenCalled();
    await expect(service.read(controller.signal)).resolves.toEqual(session);
    expect(api.readSession).toHaveBeenCalledExactlyOnceWith(controller.signal);
    expect(api.exchange).toHaveBeenCalledTimes(1);
  });

  it("reports a validated 401 on restore as guest", async () => {
    const service = createSessionService(
      {
        exchange: vi.fn<AuthApi["exchange"]>(),
        readSession: async () => {
          throw new ApiError({ kind: "http", status: 401 });
        },
      },
      async () => ({ kind: "web" }),
    );
    await expect(service.read(new AbortController().signal)).resolves.toBeNull();
  });

  it("keeps a rejected exchange visible and restores without replaying it", async () => {
    const failure = new ApiError({ kind: "http", status: 401 });
    const exchange = vi.fn<AuthApi["exchange"]>(async () => {
      throw failure;
    });
    const service = createSessionService(
      { exchange, readSession: async () => session },
      async () => ({ kind: "telegram", credentials: launch }),
    );
    const { signal } = new AbortController();
    await expect(service.read(signal)).rejects.toBe(failure);
    await expect(service.read(signal)).resolves.toEqual(session);
    expect(exchange).toHaveBeenCalledTimes(1);
  });

  it("propagates invalid responses and supports a backend-free Web guest", async () => {
    const failure = new ApiError({ kind: "contract" });
    const signal = new AbortController().signal;
    const broken = createSessionService(
      {
        exchange: vi.fn<AuthApi["exchange"]>(),
        readSession: async () => {
          throw failure;
        },
      },
      async () => ({ kind: "web" }),
    );
    await expect(broken.read(signal)).rejects.toBe(failure);
    await expect(
      createSessionService(undefined, async () => ({ kind: "web" })).read(signal),
    ).resolves.toBeNull();
    await expect(
      createSessionService(undefined, async () => ({ kind: "vk" })).read(signal),
    ).rejects.toMatchObject({ name: "SessionUnavailableError" });
  });
  it("never treats an uncertain embedded exchange as guest or replays credentials", async () => {
    const abort = new ApiError({ kind: "abort" });
    const exchange = vi.fn<AuthApi["exchange"]>(async () => {
      throw abort;
    });
    const service = createSessionService(
      {
        exchange,
        readSession: async () => {
          throw new ApiError({ kind: "http", status: 401 });
        },
      },
      async () => ({ kind: "telegram", credentials: launch }),
    );
    const { signal } = new AbortController();

    await expect(service.read(signal)).rejects.toBe(abort);
    await expect(service.read(signal)).rejects.toMatchObject({
      name: "SessionUnavailableError",
    });
    expect(exchange).toHaveBeenCalledTimes(1);
  });

  it("clears a restored embedded session on a subsequent verified expiry", async () => {
    const readSession = vi
      .fn<AuthApi["readSession"]>()
      .mockResolvedValueOnce(session)
      .mockRejectedValue(new ApiError({ kind: "http", status: 401 }));
    const service = createSessionService(
      { exchange: vi.fn<AuthApi["exchange"]>(), readSession },
      async () => ({ kind: "telegram" }),
    );
    const { signal } = new AbortController();

    await expect(service.read(signal)).resolves.toEqual(session);
    await expect(service.read(signal)).resolves.toBeNull();
  });
});
