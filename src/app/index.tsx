import "./styles/main.scss";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { I18nProvider, QueryClientProvider, RouterProvider } from "@/app/providers";

const rootElement = document.getElementById("root")!;

if (!rootElement.innerHTML) {
  const root = createRoot(rootElement);

  root.render(
    <StrictMode>
      <QueryClientProvider>
        <I18nProvider>
          <RouterProvider />
        </I18nProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
