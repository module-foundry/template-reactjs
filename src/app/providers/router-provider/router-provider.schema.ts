import { object, type InferOutput } from "valibot";

export const routerProviderPropsSchema = object({});

export type RouterProviderProps = InferOutput<typeof routerProviderPropsSchema>;
