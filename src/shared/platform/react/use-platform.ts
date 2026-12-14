import { useStore } from "zustand";

import { platformRuntime } from "../runtime/platform";
import { type PlatformSnapshot } from "../runtime/platform-contract";

export const usePlatform = <Value>(select: (state: PlatformSnapshot) => Value): Value =>
  useStore(platformRuntime.store, select);
