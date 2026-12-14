import styles from "./navigation.module.scss";

import { type ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { LOCALE_OPTIONS } from "@/shared/i18n";

import { useLocaleSelection, type ChangeLocale } from "../../model";

interface NavigationProps {
  onLocaleChange: ChangeLocale;
}

export const Navigation = ({ onLocaleChange }: NavigationProps): ReactElement => {
  const { t, i18n } = useTranslation();
  const { locale, pending, unavailable, select } = useLocaleSelection(
    i18n.resolvedLanguage,
    onLocaleChange,
  );

  return (
    <nav className={styles.root} aria-label={t(($) => $.app.home)}>
      <Link className={styles.brand} to="/">
        {t(($) => $.app.brand)}
      </Link>
      <div>
        <label className={styles.locale} aria-busy={pending}>
          <span className={styles.label}>{t(($) => $.app.language)}</span>
          <select
            value={locale}
            disabled={pending}
            onChange={(event) => {
              void select(event.currentTarget.value);
            }}
          >
            {LOCALE_OPTIONS.map(({ code, label }) => (
              <option key={code} value={code} lang={code}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {unavailable && <output>{t(($) => $.app.languageUnavailable)}</output>}
      </div>
    </nav>
  );
};
