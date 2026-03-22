import { type PropsWithChildren } from "react";
import { looseObject, type InferOutput } from "valibot";

export const queryClientProviderPropsSchema = looseObject({});

export type QueryClientProviderProps = PropsWithChildren<
  InferOutput<typeof queryClientProviderPropsSchema>
>;
