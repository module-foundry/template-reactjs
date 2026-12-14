import { linkOptions } from "@tanstack/react-router";

export const homeLink = linkOptions({ to: "/" });

// @ts-expect-error Only registered routes are accepted.
export const unknownLink = linkOptions({ to: "/unregistered" });
