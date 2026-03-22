import { type AllHTMLAttributes } from "react";
import { type ErrorComponentProps } from "@tanstack/react-router";
import { custom, type InferOutput } from "valibot";

export const errorInterceptionPropsSchema = custom<ErrorComponentProps>(() => true);

export type ErrorInterceptionProps = InferOutput<typeof errorInterceptionPropsSchema> &
  AllHTMLAttributes<HTMLElement>;
