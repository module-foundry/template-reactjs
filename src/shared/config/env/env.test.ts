import { describe, expect, it } from "vitest";

import { readConfig } from "./env";

describe("public API configuration", () => {
  it("uses the current origin only when explicitly enabled", () => {
    expect(readConfig(undefined, "https://starter.test", false)).toEqual({});
    expect(readConfig("same-origin", "https://starter.test", false)).toEqual({
      apiOrigin: "https://starter.test",
    });
  });

  it.each([
    "http://api.test",
    "https://user:pass@api.test",
    "https://api.test/private",
    "https://api.test/?id=1",
    "//api.test",
    "javascript:void(0)",
  ])("rejects an invalid production origin %s", (value) => {
    expect(() => readConfig(value, "https://starter.test", false)).toThrow(Error);
  });
});
