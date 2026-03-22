import { uuid } from "./uuid";

describe("uuid", () => {
  it("returns a non-empty string", () => {
    const value = uuid();

    expect(typeof value).toBe("string");
    expect(value.length).toBeGreaterThan(0);
  });

  it("matches UUID v4 format", () => {
    const value = uuid();
    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    expect(value).toMatch(uuidV4Regex);
  });

  it("produces unique values in a small batch", () => {
    const batch = Array.from({ length: 100 }, () => uuid());
    const uniqueValues = new Set(batch);

    expect(uniqueValues.size).toBe(batch.length);
  });
});
