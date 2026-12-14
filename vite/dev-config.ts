import { type UserConfig } from "vite";

import { baseConfig } from "./base-config.ts";

const DEV_PORT = 3000;

export default (): UserConfig => ({
  ...baseConfig,
  server: {
    port: DEV_PORT,
    strictPort: true,
    open: true,
  },
  css: {
    modules: { generateScopedName: "[name]__[local]__[hash:base64:6]" },
  },
  dev: {
    sourcemap: { css: true },
  },
});
