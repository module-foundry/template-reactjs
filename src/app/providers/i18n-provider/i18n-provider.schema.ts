import { type PropsWithChildren } from "react";
import { looseObject, type InferOutput } from "valibot";

export const i18nProviderPropsSchema = looseObject({});

export type I18nProviderProps = PropsWithChildren<
  InferOutput<typeof i18nProviderPropsSchema>
>;
