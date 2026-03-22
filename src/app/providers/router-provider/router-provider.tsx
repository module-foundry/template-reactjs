import { type FC } from "react";
import { RouterProvider as P } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

import { router } from "@/app/router";

import { type RouterProviderProps } from "./router-provider.schema";

export const RouterProvider: FC<RouterProviderProps> = ({}) => {
  return (
    <>
      <P router={router} />
      {import.meta.env.DEV && <TanStackRouterDevtools router={router} />}
    </>
  );
};

export default RouterProvider;
