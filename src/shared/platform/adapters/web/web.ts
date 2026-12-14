import { type PlatformAdapter } from "../../runtime/platform-contract";

export class WebAdapter implements PlatformAdapter {
  readonly haptics: PlatformAdapter["haptics"] = { impact: async () => false };
}
