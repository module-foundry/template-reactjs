import { object, type InferOutput } from "valibot";

export const rootLayoutPropsSchema = object({});

export type RootLayoutProps = InferOutput<typeof rootLayoutPropsSchema>;
