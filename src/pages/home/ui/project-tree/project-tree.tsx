import styles from "./project-tree.module.scss";

import { type ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { buildFileTree, type FileEntry } from "../../lib";
import { SessionStatus } from "../session-status/session-status";

const PATHS = Object.keys(
  import.meta.glob([
    "/public/locales/*.json",
    "/src/**/*.{ts,tsx,scss,yaml}",
    "/vite/*.ts",
    "/index.html",
    "/package.json",
    "/tsconfig.json",
    "/vite.config.ts",
  ]),
);

// Vite excludes the module containing the glob.
const TREE = buildFileTree([...PATHS, new URL(import.meta.url).pathname]);

interface ProjectTreeProps {
  platform: string | null;
}

export const ProjectTree = ({ platform }: ProjectTreeProps): ReactElement => {
  const { t } = useTranslation();
  const descriptions = new Map([
    ["/public", t(($) => $.home.tree.public)],
    ["/src", t(($) => $.home.tree.src)],
    ["/src/app", t(($) => $.home.tree.app)],
    ["/src/entities", t(($) => $.home.tree.entities)],
    ["/src/pages", t(($) => $.home.tree.pages)],
    ["/src/shared", t(($) => $.home.tree.shared)],
    ["/src/widgets", t(($) => $.home.tree.widgets)],
    ["/vite", t(($) => $.home.tree.vite)],
  ]);

  const renderEntries = (entries: FileEntry[], parent: string): ReactElement => (
    <ul className={styles.list}>
      {entries.map(({ name, children }) => {
        const path = `${parent}/${name}`;

        if (!children) {
          return (
            <li key={name} className={styles.file}>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 12h6m-6 4h4" />
              </svg>
              <code>{name}</code>
            </li>
          );
        }

        const description = descriptions.get(path);

        return (
          <li key={name}>
            <details open={path === "/src"}>
              <summary className={styles.folder}>
                <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 18V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18" />
                </svg>
                <code>{name}</code>
                {description && <span className={styles.description}>{description}</span>}
              </summary>
              {renderEntries(children, path)}
            </details>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t(($) => $.home.tree.title)}</h1>
        {platform && (
          <span className={styles.platform}>
            {t(($) => $.app.platform)} <strong>{platform}</strong>
          </span>
        )}
      </div>
      <div className={styles.tree}>{renderEntries(TREE, "")}</div>
      <SessionStatus className={styles.session} />
    </div>
  );
};
