import { defineConfig, type UserConfig } from "vite";

export default defineConfig(async (env): Promise<UserConfig> => {
  const { command, mode } = env;
  const useProdConfig =
    command === "build" || (command === "serve" && mode === "production");

  const configModule = useProdConfig
    ? await import("./vite/prod-config.ts")
    : await import("./vite/dev-config.ts");

  return configModule.default(env);
});
