import { createRootRoute } from "@tanstack/react-router";

import { RootLayout } from "@/app/layouts";

export const rootRoute = createRootRoute({
  component: RootLayout,
});
