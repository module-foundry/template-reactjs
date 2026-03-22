import { object, type InferOutput } from "valibot";

export const footerPropsSchema = object({});

export type FooterProps = InferOutput<typeof footerPropsSchema>;
