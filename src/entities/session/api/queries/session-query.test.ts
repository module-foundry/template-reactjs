import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { ApiError } from "@/shared/api";

import { SESSION_KEY } from "../../model";
import { sessionQuery } from "./session-query";

describe("session query authorization changes", () => {
  it("clears last-known identity and private cache when a refresh confirms denied access", async () => {
    const client = new QueryClient();
    const privateKey = ["private", "previous-user"];
    const session = {
      user: { id: "previous-user", displayName: "Previous user" },
      expiresAt: "2030-01-01T00:00:00Z",
    };
    client.setQueryData(SESSION_KEY, session);
    client.setQueryData(privateKey, "private record");

    await expect(
      client.fetchQuery({
        ...sessionQuery({
          client,
          read: async () => {
            throw new ApiError({ kind: "http", status: 403 });
          },
        }),
        staleTime: 0,
      }),
    ).rejects.toMatchObject({ status: 403 });
    expect(client.getQueryData(SESSION_KEY)).toBeNull();
    expect(client.getQueryData(privateKey)).toBeUndefined();
  });
});
