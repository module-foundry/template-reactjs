import { platformRuntime } from "./runtime/platform";
import { type PlatformAdapter } from "./runtime/platform-contract";

export { connectBrowserPlatform } from "./adapters/browser";
export { usePlatform } from "./react/use-platform";
export {
  type LaunchCredentials,
  type PlatformCapabilities,
  type PlatformKind,
} from "./runtime/platform-contract";

export const platform: PlatformAdapter = platformRuntime;
