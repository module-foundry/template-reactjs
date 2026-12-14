import { type ReactElement } from "react";
import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

export const ErrorInterception = ({ reset }: ErrorComponentProps): ReactElement => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <section>
      <h1>{t(($) => $.errors.route)}</h1>
      <button
        type="button"
        onClick={() => {
          void router
            .invalidate()
            .then(reset)
            .catch(() => {});
        }}
      >
        {t(($) => $.app.retry)}
      </button>{" "}
      <button type="button" onClick={() => window.location.reload()}>
        {t(($) => $.app.reload)}
      </button>{" "}
      <Link to="/">{t(($) => $.app.home)}</Link>
    </section>
  );
};
