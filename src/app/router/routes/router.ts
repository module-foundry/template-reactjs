import {
  createRoute,
  createRouter,
  lazyRouteComponent,
  type Router,
} from "@tanstack/react-router";

import { ErrorInterception } from "@/pages/error-interception";
import { NotFound } from "@/pages/not-found";

import { RoutePending, rootRoute, type RouterContext } from "./root-route";

const PENDING_DELAY_MS = 200;
const PENDING_MIN_DURATION_MS = 150;

const home = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: lazyRouteComponent(() => import("@/pages/home"), "Home"),
});

const tree = rootRoute.addChildren([home]);

export type AppRouter = Router<typeof tree>;

export const createAppRouter = (context: RouterContext): AppRouter =>
  createRouter({
    routeTree: tree,
    context,
    defaultPendingComponent: RoutePending,
    defaultErrorComponent: ErrorInterception,
    defaultNotFoundComponent: NotFound,
    defaultPendingMs: PENDING_DELAY_MS,
    defaultPendingMinMs: PENDING_MIN_DURATION_MS,
  });

declare module "@tanstack/react-router" {
  interface Register {
    router: AppRouter;
  }
}
