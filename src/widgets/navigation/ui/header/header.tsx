import "./header.scss";

import { type FC } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { component } from "@/shared/lib";

import { NAV_LINKS, headerPropsSchema, type HeaderProps } from "@/widgets/navigation";

const Header: FC<HeaderProps> = () => {
  const { t } = useTranslation();

  return (
    <nav className="header">
      <Link to={"/"} replace={true}>
        <h2>{t("navigation.header.home")}</h2>
      </Link>

      <ul className="header__links">
        {NAV_LINKS.map((link) => (
          <li key={link.to}>
            <Link to={link.to}>
              <p>{t(`navigation.${link.labelKey}`)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default component(Header, { schema: headerPropsSchema });
