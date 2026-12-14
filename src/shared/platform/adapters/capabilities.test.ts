import { describe, expect, it } from "vitest";

import { parseSafeArea } from "./capabilities";

describe("SDK capabilities", () => {
  it("accepts only finite, bounded, complete SDK safe-area values", () => {
    const insets = { top: 8, right: 0, bottom: 16, left: 0 };
    expect(parseSafeArea(insets)).toEqual(insets);
    expect(parseSafeArea({ ...insets, top: Number.POSITIVE_INFINITY })).toBeUndefined();
    expect(parseSafeArea({ ...insets, bottom: -1 })).toBeUndefined();
    expect(parseSafeArea({ top: 8 })).toBeUndefined();
  });
});
