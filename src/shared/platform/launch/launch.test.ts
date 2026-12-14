import { describe, expect, it } from "vitest";

import { prepareLaunch, type PreparedLaunch } from "./launch";

const TELEGRAM_DATA = `auth_date=1700000000&hash=${"0".repeat(64)}`;
const TELEGRAM_PARAMS = `tgWebAppVersion=8.0&tgWebAppPlatform=web&tgWebAppData=${encodeURIComponent(TELEGRAM_DATA)}`;
const VK_PARAMS = `vk_app_id=123&vk_user_id=456&vk_platform=desktop_web&vk_future_field=x&sign=${"a".repeat(43)}`;
const prepare = (suffix = ""): PreparedLaunch =>
  prepareLaunch(new URL(`https://example.test/settings${suffix}`));

describe("platform launch", () => {
  it.each(["", "?sign=unrelated#details", "?tab=preferences#details"])(
    "uses Web for a URL without host launch parameters (%s)",
    (suffix) => {
      const { launch, url } = prepare(suffix);
      expect(launch).toEqual({ kind: "web" });
      expect(url.href).toBe(`https://example.test/settings${suffix}`);
    },
  );

  it.each([
    ["?tgWebAppStartParam=settings#details", "#details"],
    ["?tab=account&vk_ref=fixture&sign=fixture#details?vk_log=1", "?tab=account#details"],
  ])(
    "scrubs orphaned provider fields in %s without authenticating or changing route fields",
    (suffix, clean) => {
      const { launch, url } = prepare(suffix);
      expect(launch).toEqual({ kind: "web" });
      expect(url.href).toBe(`https://example.test/settings${clean}`);
    },
  );

  it("captures Telegram init data without changing the inner query string", () => {
    const { launch, url } = prepare(`?tab=account#detail?${TELEGRAM_PARAMS}`);
    expect(launch).toEqual({ kind: "telegram", version: "8.0", initData: TELEGRAM_DATA });
    expect(url.href).toBe("https://example.test/settings?tab=account#detail");
  });

  it("supports Telegram keyboard launches without credentials", () => {
    expect(prepare("#tgWebAppVersion=8.0&tgWebAppPlatform=web").launch).toEqual({
      kind: "telegram",
      version: "8.0",
    });
  });

  it("keeps all signed VK fields for verification and strips them from routing", () => {
    const { launch, url } = prepare(`?${VK_PARAMS}&tab=account#details?vk_log=1`);
    expect(launch).toEqual({ kind: "vk", launchParams: VK_PARAMS });
    expect(url.href).toBe("https://example.test/settings?tab=account#details");
  });

  it.each([
    ["?vk_app_id=123", "invalid-launch"],
    [`?${VK_PARAMS}&vk_app_id=321`, "invalid-launch"],
    ["#tgWebAppData=invalid", "invalid-launch"],
    ["#tgWebAppVersion=8.0&tgWebAppPlatform=web&tgWebAppData=invalid", "invalid-launch"],
    [`?${VK_PARAMS}#${TELEGRAM_PARAMS}`, "ambiguous-launch"],
  ])("rejects %s as %s", (suffix, reason) => {
    const { launch, url } = prepare(suffix);
    expect(launch).toEqual({ kind: "error", reason });
    expect(url.href).toBe("https://example.test/settings");
  });
});
