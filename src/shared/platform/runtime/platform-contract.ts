import { type StoreApi } from "zustand/vanilla";

export type PlatformKind = "web" | "telegram" | "vk";
export type PlatformFailure =
  | "invalid-launch"
  | "ambiguous-launch"
  | "unavailable"
  | "timeout";

export interface SafeArea {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface PlatformCapabilities {
  theme?: "light" | "dark";
  safeArea?: SafeArea;
  viewportHeight?: number;
  locale?: string;
}

type ReadyPlatform = {
  [Kind in PlatformKind]: { kind: Kind; capabilities: PlatformCapabilities };
}[PlatformKind];

export type PlatformSnapshot =
  | { kind: "pending" }
  | { kind: "error"; reason: PlatformFailure }
  | ReadyPlatform;

export type LaunchCredentials =
  | { provider: "telegram"; initData: string }
  | { provider: "vk"; launchParams: string };

type HapticImpact = "light" | "medium" | "heavy";

interface PlatformHaptics {
  impact: (style: HapticImpact) => Promise<boolean>;
}

export interface PlatformAdapter {
  readonly haptics: PlatformHaptics;
}

export type PlatformStore = Pick<
  StoreApi<PlatformSnapshot>,
  "getState" | "getInitialState" | "subscribe"
>;

export interface PlatformConnection {
  getSnapshot: () => PlatformSnapshot;
  start: () => Promise<LaunchCredentials | undefined>;
  dispose: () => void;
}

export interface BootstrapContext {
  signal: AbortSignal;
  update: (capabilities: PlatformCapabilities) => void;
}

export interface TelegramBootstrapContext extends BootstrapContext {
  version: string;
}

export interface PlatformAdapters {
  web: PlatformAdapter;
  telegram: (options: TelegramBootstrapContext) => Promise<PlatformAdapter>;
  vk: (options: BootstrapContext) => Promise<PlatformAdapter>;
}
