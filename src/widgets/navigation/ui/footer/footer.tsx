import "./footer.scss";

import { type FC } from "react";
import { useTranslation } from "react-i18next";

import { component } from "@/shared/lib";

import { footerPropsSchema, type FooterProps } from "@/widgets/navigation";

const Footer: FC<FooterProps> = () => {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <p>{t("navigation.footer.note")}</p>
    </footer>
  );
};

export default component(Footer, { schema: footerPropsSchema });
