import { describe, expect, it } from "vitest";

import { chooseLocale } from "./locale";

describe("locale selection", () => {
  it("prefers an explicit language, then platform and browser, then the configured default", () => {
    expect(chooseLocale("ru", "en", ["en-US"])).toBe("ru");
    expect(chooseLocale("unsupported", "RU-ru", ["en-US"])).toBe("ru");
    expect(chooseLocale(undefined, undefined, ["de", "ru-RU"])).toBe("ru");
    expect(chooseLocale(undefined, undefined, ["unsupported"])).toBe("en");
    expect(chooseLocale(undefined, undefined, ["unsupported"], "ru")).toBe("ru");
  });
});
