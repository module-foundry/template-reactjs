import styles from "./session-status.module.scss";

import { type ReactElement } from "react";
import clsx from "clsx";
import { isValid, parseISO } from "date-fns";
import { useTranslation } from "react-i18next";

import { formatSessionError } from "../../lib";
import { useSessionStatus } from "../../model";

interface SessionStatusProps {
  className?: string | undefined;
}

export const SessionStatus = ({
  className = styles.root,
}: SessionStatusProps): ReactElement => {
  const { t, i18n } = useTranslation();
  const { session, busy, loading, paused, failure, logout, recheck } = useSessionStatus();
  const expiry = session ? parseISO(session.expiresAt) : undefined;

  return (
    <section
      className={clsx(className, failure && styles.error)}
      aria-labelledby="session-title"
      aria-busy={busy}
    >
      <h2 className={styles.title} id="session-title">
        {t(($) => $.home.session)}
      </h2>
      {session ? (
        <>
          <p className={styles.message}>
            {t(($) => $.home.signedIn, { name: session.user.displayName })}
          </p>
          {expiry && isValid(expiry) && (
            <p className={styles.message}>
              {t(($) => $.home.expiry, {
                date: new Intl.DateTimeFormat(i18n.resolvedLanguage, {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(expiry),
              })}
            </p>
          )}
          {logout.available && (
            <button type="button" disabled={logout.pending} onClick={logout.submit}>
              {logout.pending ? t(($) => $.home.signingOut) : t(($) => $.home.logout)}
            </button>
          )}
        </>
      ) : (
        session === null &&
        !failure && <p className={styles.message}>{t(($) => $.home.guest)}</p>
      )}
      {loading && <output className={styles.message}>{t(($) => $.home.loading)}</output>}
      {paused && <output className={styles.message}>{t(($) => $.home.paused)}</output>}
      {failure && (
        <>
          <p className={clsx(styles.message, styles.warning)} role="alert">
            {failure.stale
              ? t(($) => $.home.stale)
              : formatSessionError(t, failure.reason)}
          </p>
          {failure.canRetry && (
            <button type="button" disabled={busy} onClick={recheck}>
              {t(($) => $.app.retry)}
            </button>
          )}
        </>
      )}
      {logout.failed && (
        <>
          <p className={clsx(styles.message, styles.warning)} role="alert">
            {t(($) => $.home.logoutFailed)}
          </p>
          <button type="button" disabled={busy} onClick={recheck}>
            {t(($) => $.home.checkSession)}
          </button>
        </>
      )}
    </section>
  );
};
