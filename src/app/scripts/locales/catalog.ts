import { object, optional, parse, string } from "valibot";

import {
  DEFAULT_LOCALE,
  normalizeLocale,
  parseLocaleCatalog,
  type Locale,
  type LocaleCatalog,
} from "@/shared/i18n";

interface Config {
  base: URL;
  local: URL;
  fallback: Locale;
}

interface Catalog {
  locale: Locale;
  messages: LocaleCatalog;
}

type LoadCatalog = (locale: Locale) => Promise<Catalog>;

const MAX_CATALOG_BYTES = 65_536;
const CATALOG_TIMEOUT_MS = 3_000;

const configSchema = object({
  location: optional(string()),
  fallback: optional(string()),
});

export const readConfig = (env: unknown, origin: string, basePath: string): Config => {
  const { location, fallback } = parse(configSchema, env);
  const local = new URL("locales/", new URL(basePath, origin));
  const base = location ? new URL(location, origin) : local;
  const allowed =
    base.protocol === "https:" || (base.protocol === "http:" && base.origin === origin);

  if (!allowed || base.username || base.password || base.search || base.hash) {
    throw new Error("Invalid locale catalog directory");
  }

  if (!base.pathname.endsWith("/")) base.pathname += "/";
  return { base, local, fallback: normalizeLocale(fallback) ?? DEFAULT_LOCALE };
};

const fetchCatalog = async (
  fetch: typeof globalThis.fetch,
  url: string,
): Promise<LocaleCatalog> => {
  const response = await fetch(url, {
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(CATALOG_TIMEOUT_MS),
  });

  const mime = response.headers
    .get("content-type")
    ?.split(";", 1)[0]
    ?.trim()
    .toLowerCase();
  if (
    !response.ok ||
    !response.body ||
    response.redirected ||
    mime !== "application/json"
  ) {
    void response.body?.cancel().catch(() => {});
    throw new Error("Invalid locale catalog response");
  }

  let bytes = 0;
  const body = response.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, stream) {
        bytes += chunk.byteLength;
        if (bytes > MAX_CATALOG_BYTES) throw new Error("Locale catalog is too large");
        stream.enqueue(chunk);
      },
    }),
  );

  const value: unknown = await new Response(body).json();
  return parseLocaleCatalog(value);
};

export const createLoader = (
  fetch: typeof globalThis.fetch,
  { base, local, fallback }: Config,
): LoadCatalog => {
  const cache = new Map<string, Promise<LocaleCatalog>>();

  return async (wanted: Locale): Promise<Catalog> => {
    const choices = [
      [wanted, base],
      [fallback, base],
      [fallback, local],
    ] as const;
    const tried = new Set<string>();

    for (const [locale, dir] of choices) {
      const url = new URL(`${locale}.json`, dir).href;
      if (tried.has(url)) continue;
      tried.add(url);

      let request = cache.get(url);
      if (!request) {
        request = fetchCatalog(fetch, url).catch((error: unknown) => {
          cache.delete(url);
          throw error;
        });
        cache.set(url, request);
      }

      try {
        return { locale, messages: await request };
      } catch {}
    }

    throw new Error("Translation catalogs are unavailable");
  };
};
