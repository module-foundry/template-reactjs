import { type FC } from "react";
import { useTranslation } from "react-i18next";

import { component } from "@/shared/lib";

import { seoPropsSchema, type SeoProps } from "./seo.schema";

const Seo: FC<SeoProps> = ({ pageKey }) => {
  const { t, i18n } = useTranslation();

  const titlePrefix = (value: string) => `${value} / ${t("app.prefix")}`;

  const title = titlePrefix(t(`${pageKey}.seo.title`) || t("app.title"));
  const description = t(`${pageKey}.seo.description`) || t("app.description");
  const lang = i18n.resolvedLanguage ?? i18n.language;

  return (
    <>
      <title>{title}</title>

      <meta name="description" content={description} />

      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:locale" content={lang === "ru" ? "ru_RU" : "en_US"} />

      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </>
  );
};

export default component(Seo, { schema: seoPropsSchema });
