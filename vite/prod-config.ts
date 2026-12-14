import { loadEnv, type ConfigEnv, type UserConfig } from "vite";
import { compression } from "vite-plugin-compression2";

import { baseConfig } from "./base-config.ts";

const BROWSER_TARGETS = ["chrome116", "edge116", "firefox124", "safari17.4", "ios17.4"];
const ANALYSIS_DIRECTORY = "build/analysis";

export default ({ command, mode }: ConfigEnv): UserConfig => {
  const env = command === "build" ? loadEnv(mode, process.cwd(), "BUILD_") : {};
  const isAnalyze = env.BUILD_ANALYZE === "true";

  return {
    ...baseConfig,
    plugins: [...baseConfig.plugins, env.BUILD_COMPRESS === "true" && compression()],
    css: {
      modules: { generateScopedName: "_[hash:base64:10]" },
    },
    build: {
      target: BROWSER_TARGETS,
      cssTarget: BROWSER_TARGETS,
      cssCodeSplit: false,
      cssMinify: "lightningcss",
      minify: "oxc",
      sourcemap: false,
      assetsInlineLimit: 0,
      ...(isAnalyze && { outDir: ANALYSIS_DIRECTORY }),
      rolldownOptions: {
        output: {
          minify: {
            compress: { dropConsole: true, dropDebugger: true },
          },
        },
      },
    },
  };
};
