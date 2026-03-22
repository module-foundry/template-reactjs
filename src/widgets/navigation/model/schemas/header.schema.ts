import { object, type InferOutput } from "valibot";

export const headerPropsSchema = object({});

export type HeaderProps = InferOutput<typeof headerPropsSchema>;
