import { describe, expect, it, vi } from "vitest";

import en from "../../../../public/locales/en.json";
import ru from "../../../../public/locales/ru.json";

import { createLoader, readConfig } from "./catalog";

const app = "https://starter.test";
const origin = "https://catalogs.test";
const remote = { location: `${origin}/current`, fallback: "en" };

describe("locale catalog loading", () => {
  it("fetches the selected language once without credentials", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(Response.json(ru));
    const load = createLoader(fetch, readConfig(remote, app, "/"));

    await expect(load("ru")).resolves.toEqual({ locale: "ru", messages: ru });
    await expect(load("ru")).resolves.toMatchObject({ locale: "ru" });
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      `${origin}/current/ru.json`,
      expect.objectContaining({
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
      }),
    );
  });

  it("uses the configured default when the selected language is missing", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(Response.json(ru));
    const load = createLoader(fetch, readConfig({ ...remote, fallback: "ru" }, app, "/"));

    await expect(load("en")).resolves.toEqual({ locale: "ru", messages: ru });
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      `${origin}/current/en.json`,
      `${origin}/current/ru.json`,
    ]);
  });

  it("uses the same-origin default when the download directory has no usable catalog", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(Response.json({ app: {} }))
      .mockResolvedValueOnce(
        new Response("<html>SPA fallback</html>", {
          headers: { "content-type": "text/html" },
        }),
      )
      .mockResolvedValueOnce(Response.json(en));
    const load = createLoader(fetch, readConfig(remote, app, "/starter/"));

    await expect(load("ru")).resolves.toEqual({ locale: "en", messages: en });
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      `${origin}/current/ru.json`,
      `${origin}/current/en.json`,
      `${app}/starter/locales/en.json`,
    ]);
  });

  it("rejects oversized catalogs before using them", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(Response.json({ ...en, blob: "x".repeat(64 * 1024) }));
    const load = createLoader(fetch, readConfig({}, app, "/"));

    await expect(load("en")).rejects.toThrow("Translation catalogs are unavailable");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([
    "http://catalogs.test/locale",
    "https://user:pass@catalogs.test/",
    "/locales/?token=preview",
    "data:text/plain,no",
  ])("rejects an unsafe catalog directory %s", (location) =>
    expect(() => readConfig({ location }, app, "/")).toThrow(
      "Invalid locale catalog directory",
    ),
  );
});
