import { type FC } from "react";
import { QueryClientProvider as P } from "@tanstack/react-query";

import { queryClient } from "@/shared/lib";

import { type QueryClientProviderProps } from "./query-client-provider.schema";

const QueryClientProvider: FC<QueryClientProviderProps> = ({ children }) => {
  return <P client={queryClient}>{children}</P>;
};

export default QueryClientProvider;
