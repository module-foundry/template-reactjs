import { createInstance } from "i18next";
import { describe, expect, it } from "vitest";

import { ApiError } from "@/shared/api";
import en from "../../../../../public/locales/en.json";
import ru from "../../../../../public/locales/ru.json";

import { formatSessionError } from "./format-session-error";

describe("session error localization", () => {
  it("maps validated codes and field paths without displaying an unknown server code", async () => {
    const i18n = createInstance();
    const t = await i18n.init({
      lng: "ru",
      fallbackLng: "en",
      resources: {
        en: { translation: en },
        ru: { translation: ru },
      },
    });
    expect(
      formatSessionError(
        t,
        new ApiError({ kind: "http", status: 403, code: "forbidden" }),
      ),
    ).toBe(ru.errors.forbidden);
    expect(
      formatSessionError(
        t,
        new ApiError({ kind: "http", status: 500, code: "unknown_backend_code" }),
      ),
    ).toBe(ru.errors.unknown);
    expect(formatSessionError(t, new ApiError({ kind: "contract", status: 401 }))).toBe(
      ru.errors.unknown,
    );
    expect(
      formatSessionError(
        t,
        new ApiError({
          kind: "http",
          status: 400,
          issues: [{ code: "invalid", path: ["credentials", 0, "initData"] }],
        }),
      ),
    ).toBe(ru.errors.credentialField);
  });
});
