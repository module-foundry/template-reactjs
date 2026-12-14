import { type ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

export const NotFound = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <section>
      <h1>{t(($) => $.errors.notFound)}</h1>
      <Link to="/">{t(($) => $.app.home)}</Link>
    </section>
  );
};
