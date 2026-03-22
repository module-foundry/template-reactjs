import { QueryClient } from "@tanstack/react-query";

import { queryClient } from "./query";

describe("queryClient", () => {
  it("creates shared QueryClient instance", () => {
    expect(queryClient).toBeInstanceOf(QueryClient);
    expect(queryClient.getQueryCache()).toBeDefined();
  });
});
