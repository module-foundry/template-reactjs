import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { type UserConfig } from "vite";

export const baseConfig = {
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
  },
} satisfies UserConfig;
