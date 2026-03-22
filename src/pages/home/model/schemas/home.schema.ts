import { type AllHTMLAttributes } from "react";
import { object, type InferOutput } from "valibot";

export const homePropsSchema = object({});

export type HomeProps = InferOutput<typeof homePropsSchema> &
  AllHTMLAttributes<HTMLElement>;
