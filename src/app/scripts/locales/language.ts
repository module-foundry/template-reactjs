import { createInstance, type i18n } from "i18next";
import { initReactI18next } from "react-i18next";

import {
  chooseLocale,
  normalizeLocale,
  SUPPORTED_LOCALES,
  type Locale,
} from "@/shared/i18n";

import { createLoader, readConfig } from "./catalog";

const LOCALE_STORAGE_KEY = "react-starter.locale";

interface Language {
  i18n: i18n;
  select: (locale: Locale) => Promise<boolean>;
  applyLocale: (language: string | undefined) => Promise<void>;
}

export const initLanguage = async (window: Window): Promise<Language> => {
  const config = readConfig(
    {
      location: import.meta.env.VITE_LOCALES_URL,
      fallback: import.meta.env.VITE_DEFAULT_LOCALE,
    },
    window.location.origin,
    import.meta.env.BASE_URL,
  );
  const i18n = createInstance();
  const load = createLoader(window.fetch.bind(window), config);
  let explicit: Locale | undefined;
  try {
    explicit = normalizeLocale(
      window.localStorage.getItem(LOCALE_STORAGE_KEY) ?? undefined,
    );
  } catch {
    explicit = undefined;
  }

  const initial = await load(
    chooseLocale(explicit, undefined, window.navigator.languages, config.fallback),
  );
  const syncHtml = (language: string): void => {
    const html = window.document.documentElement;
    html.lang = language;
    html.dir = i18n.dir(language);
  };

  i18n.on("languageChanged", syncHtml);
  await i18n.use(initReactI18next).init({
    resources: { [initial.locale]: { translation: initial.messages } },
    supportedLngs: [...SUPPORTED_LOCALES],
    lng: initial.locale,
    fallbackLng: config.fallback,
    interpolation: { escapeValue: false },
  });

  let generation = 0;
  const activate = async (locale: Locale): Promise<boolean> => {
    const request = ++generation;
    if (i18n.resolvedLanguage === locale) return true;

    const catalog = await load(locale);
    if (request !== generation) return false;
    i18n.addResourceBundle(catalog.locale, "translation", catalog.messages);
    await i18n.changeLanguage(catalog.locale);
    return request === generation && catalog.locale === locale;
  };

  const select = async (locale: Locale): Promise<boolean> => {
    explicit = locale;
    try {
      if (!(await activate(locale))) return false;
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      return i18n.resolvedLanguage === locale;
    }
    return true;
  };

  const applyLocale = async (language: string | undefined): Promise<void> => {
    const locale = normalizeLocale(language);
    if (!explicit && locale) await activate(locale);
  };

  return { i18n, select, applyLocale };
};
