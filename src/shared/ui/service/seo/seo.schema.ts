import { object, string, type InferOutput } from "valibot";

export const seoPropsSchema = object({
  pageKey: string(),
});

export type SeoProps = InferOutput<typeof seoPropsSchema>;
