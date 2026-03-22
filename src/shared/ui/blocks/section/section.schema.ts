import { type PropsWithChildren } from "react";
import { looseObject, optional, picklist, string, type InferOutput } from "valibot";

export const sectionTagSchema = picklist(["section", "header", "footer", "div"]);

export const sectionPropsSchema = looseObject({
  pageKey: string(),
  wrapperClassName: optional(string()),
  tag: optional(sectionTagSchema),
  className: optional(string()),
});

export type SectionProps = PropsWithChildren<InferOutput<typeof sectionPropsSchema>>;
