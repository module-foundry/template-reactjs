import { type QueryClient } from "@tanstack/react-query";

import { PRIVATE_QUERY_PREFIX } from "./constants";

export const clearPrivateQueries = async (client: QueryClient): Promise<void> => {
  await client.cancelQueries({ queryKey: PRIVATE_QUERY_PREFIX });
  client.removeQueries({ queryKey: PRIVATE_QUERY_PREFIX });
};
