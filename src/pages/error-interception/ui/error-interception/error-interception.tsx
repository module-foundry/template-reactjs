import { type FC } from "react";
import { useTranslation } from "react-i18next";

import { Section, Seo } from "@/shared/ui";

import { type ErrorInterceptionProps } from "@/pages/error-interception";

const pageKey = "error-interception";

const ErrorInterception: FC<ErrorInterceptionProps> = ({
  error: _error,
  info: _info,
  reset: _reset,
  children: _children,
  ...html
}) => {
  const { t } = useTranslation();

  const title = t(`${pageKey}.title.header`);
  const text = t(`${pageKey}.title.subheader`);

  return (
    <div {...html}>
      <Seo pageKey={pageKey} />

      <Section pageKey={pageKey}>
        <h1>{title}</h1>
        <p>{text}</p>
      </Section>
    </div>
  );
};

export default ErrorInterception;
