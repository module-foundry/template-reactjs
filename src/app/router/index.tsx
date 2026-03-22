import { createRouter } from "@tanstack/react-router";

import { ErrorInterception } from "@/pages/error-interception";
import { NotFound } from "@/pages/not-found";

import { rootRoute } from "./root-route";
import * as routes from "./routes";

export const routeTree = rootRoute.addChildren(Object.values(routes));

export const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFound,
  defaultErrorComponent: ErrorInterception,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
