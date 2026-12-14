import { useState } from "react";

import { chooseLocale, type Locale } from "@/shared/i18n";

export type ChangeLocale = (locale: Locale) => Promise<boolean>;

interface LocaleSelection {
  locale: Locale;
  pending: boolean;
  unavailable: boolean;
  select: (value: string) => Promise<void>;
}

export const useLocaleSelection = (
  language: string | undefined,
  onLocaleChange: ChangeLocale,
): LocaleSelection => {
  const [status, setStatus] = useState<"idle" | "loading" | "unavailable">("idle");

  const select = async (value: string): Promise<void> => {
    const locale = chooseLocale(value, undefined, []);
    setStatus("loading");
    const loaded = await onLocaleChange(locale);
    setStatus(loaded ? "idle" : "unavailable");
  };

  return {
    locale: chooseLocale(language, undefined, []),
    pending: status === "loading",
    unavailable: status === "unavailable",
    select,
  };
};
