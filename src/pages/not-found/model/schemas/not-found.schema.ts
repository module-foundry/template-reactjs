import { type AllHTMLAttributes } from "react";
import { type NotFoundRouteProps } from "@tanstack/react-router";
import { custom, type InferOutput } from "valibot";

export const notFoundPropsSchema = custom<NotFoundRouteProps>(() => true);

export type NotFoundProps = InferOutput<typeof notFoundPropsSchema> &
  Omit<AllHTMLAttributes<HTMLElement>, "data">;
