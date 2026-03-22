import { type FC } from "react";
import { useTranslation } from "react-i18next";

import { Section, Seo } from "@/shared/ui";

import { type HomeProps } from "@/pages/home";

const pageKey = "home";

const Home: FC<HomeProps> = ({ children: _children, ...rest }) => {
  const { t } = useTranslation();

  const title = t(`${pageKey}.title.header`);
  const text = t(`${pageKey}.title.subheader`);

  return (
    <div {...rest}>
      <Seo pageKey={pageKey} />

      <Section pageKey={pageKey}>
        <h1>{title}</h1>
        <p>{text}</p>
      </Section>
    </div>
  );
};

export default Home;
