import { describe, expect, expectTypeOf, it } from "vitest";

import en from "../../../../public/locales/en.json";
import ru from "../../../../public/locales/ru.json";

import { parseLocaleCatalog } from "./catalog";

describe("locale catalog", () => {
  it("accepts both public catalogs and keeps their key types in sync", () => {
    expectTypeOf<typeof ru>().toEqualTypeOf<typeof en>();
    expect(parseLocaleCatalog(en)).toEqual(en);
    expect(parseLocaleCatalog(ru)).toEqual(ru);
  });

  it("rejects malformed catalogs", () => {
    expect(() => parseLocaleCatalog({ app: {} })).toThrow("Empty translation catalog");
    expect(() => parseLocaleCatalog({ app: { brand: " " } })).toThrow("Invalid format");
    expect(() => parseLocaleCatalog({ app: { brand: 12 } })).toThrow("Invalid type");
    expect(() => parseLocaleCatalog({ app: ["Starter"] })).toThrow("Invalid format");
    expect(() => parseLocaleCatalog({ "app.brand": "Starter" })).toThrow(
      "Invalid format",
    );
  });
});
