import "i18next";

import { type default as english } from "../../../../public/locales/en.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: typeof english };
    enableSelector: true;
  }
}
