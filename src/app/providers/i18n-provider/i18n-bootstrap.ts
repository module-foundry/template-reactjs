import i18next, { type Resource } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import { I18N_DEBUG, I18N_FALLBACK_LNG, I18N_STORAGE_KEY } from "@/shared/config";

type Messages = Record<string, unknown>;

const jsonModules = import.meta.glob<Messages>(
  [
    "../../locales/*.json",
    "../../*/model/locales/*.json",
    "../../../shared/assets/locales/*.json",
    "../../../pages/*/model/locales/*.json",
    "../../../widgets/*/model/locales/*.json",
    "../../../features/*/model/locales/*.json",
    "../../../entities/*/model/locales/*.json",
  ],
  {
    eager: true,
    import: "default",
  },
);

const extractLocale = (path: string): string | null =>
  path.match(/\/([^/]+)\.json$/)?.[1] ?? null;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const deepMerge = (
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> => {
  const result: Record<string, unknown> = { ...target };

  for (const [key, value] of Object.entries(source)) {
    const current = result[key];

    if (isPlainObject(current) && isPlainObject(value)) {
      result[key] = deepMerge(current, value);
    } else {
      result[key] = value;
    }
  }

  return result;
};

const buildI18nResources = (): Resource => {
  const treesByLocale: Record<string, Record<string, unknown>> = {};

  for (const path of Object.keys(jsonModules).sort()) {
    const locale = extractLocale(path);

    if (!locale) continue;

    const chunk = jsonModules[path];
    treesByLocale[locale] = deepMerge(treesByLocale[locale] ?? {}, chunk);
  }

  const resource: Resource = {};

  for (const [locale, tree] of Object.entries(treesByLocale)) {
    resource[locale] = {
      translation: tree,
    };
  }

  return resource;
};

const i18nResources = buildI18nResources();

export const i18n = i18next.createInstance();

let bootstrapPromise: Promise<void> | null = null;

export const bootstrapAppI18n = (): Promise<void> => {
  if (i18n.isInitialized) {
    return Promise.resolve();
  }

  if (!bootstrapPromise) {
    bootstrapPromise = i18n
      .use(LanguageDetector)
      .use(initReactI18next)
      .init({
        debug: I18N_DEBUG,
        resources: i18nResources,
        interpolation: {
          escapeValue: false,
        },
        detection: {
          order: [
            "localStorage",
            "sessionStorage",
            "cookie",
            "navigator",
            "htmlTag",
            "querystring",
          ],
          lookupLocalStorage: I18N_STORAGE_KEY,
          lookupSessionStorage: I18N_STORAGE_KEY,
          lookupCookie: I18N_STORAGE_KEY,
        },
        supportedLngs: Object.keys(i18nResources),
        fallbackLng: I18N_FALLBACK_LNG,
        react: {
          useSuspense: false,
        },
      })
      .then(() => {});
  }

  return bootstrapPromise;
};
