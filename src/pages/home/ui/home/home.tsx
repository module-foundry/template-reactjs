import styles from "./home.module.scss";

import { lazy, Suspense, type ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { usePlatform } from "@/shared/platform";

import { SessionStatus } from "../session-status/session-status";

const ProjectTree = import.meta.env.DEV
  ? lazy(async () => {
      const { ProjectTree } = await import("../project-tree/project-tree");
      return { default: ProjectTree };
    })
  : null;

export const Home = (): ReactElement => {
  const { t } = useTranslation();
  const kind = usePlatform((state) => state.kind);
  const labels = {
    web: t(($) => $.home.platform.web),
    telegram: t(($) => $.home.platform.telegram),
    vk: t(($) => $.home.platform.vk),
  };

  const platform = kind !== "pending" && kind !== "error" ? labels[kind] : null;

  if (ProjectTree) {
    return (
      <Suspense fallback={<output>{t(($) => $.app.loading)}</output>}>
        <ProjectTree platform={platform} />
      </Suspense>
    );
  }

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>{t(($) => $.home.title)}</h1>
      <p className={styles.description}>{t(($) => $.home.intro)}</p>
      {platform && (
        <dl className={styles.details}>
          <dt>{t(($) => $.app.platform)}</dt>
          <dd className={styles.value}>{platform}</dd>
        </dl>
      )}
      <SessionStatus />
    </div>
  );
};
