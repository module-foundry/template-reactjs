export const LOCALE_OPTIONS = [
  { code: "en", label: "English" },
  { code: "ru", label: "Русский" },
] as const;

export type Locale = (typeof LOCALE_OPTIONS)[number]["code"];
export const SUPPORTED_LOCALES: readonly Locale[] = LOCALE_OPTIONS.map(
  ({ code }) => code,
);
export const DEFAULT_LOCALE: Locale = "en";

export const normalizeLocale = (value: string | undefined): Locale | undefined => {
  const base = value?.trim().toLowerCase().split(/[-_]/, 1)[0];
  return SUPPORTED_LOCALES.find((locale) => locale === base);
};

export const chooseLocale = (
  explicit: string | undefined,
  platform: string | undefined,
  browser: readonly string[],
  fallback: Locale = DEFAULT_LOCALE,
): Locale =>
  normalizeLocale(explicit) ??
  normalizeLocale(platform) ??
  browser.map(normalizeLocale).find(Boolean) ??
  fallback;
