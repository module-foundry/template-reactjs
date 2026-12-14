import { maxLength, minLength, object, pipe, regex, safeParse, string } from "valibot";

import { type PlatformFailure } from "../runtime/platform-contract";

export type PlatformLaunch =
  | { kind: "web" }
  | { kind: "telegram"; version: string; initData?: string; locale?: string }
  | { kind: "vk"; launchParams: string; locale?: string }
  | { kind: "error"; reason: PlatformFailure };

export interface PreparedLaunch {
  launch: PlatformLaunch;
  url: URL;
}

const MAX_LAUNCH_LENGTH = 8_192;
const MAX_VERSION_LENGTH = 16;
const MAX_PLATFORM_LENGTH = 48;

const versionSchema = pipe(
  string(),
  maxLength(MAX_VERSION_LENGTH),
  regex(/^\d+\.\d+(?:\.\d+)?$/),
);
const platformSchema = pipe(
  string(),
  minLength(1),
  maxLength(MAX_PLATFORM_LENGTH),
  regex(/^[a-z0-9_]+$/i),
);
const positiveInteger = pipe(string(), regex(/^[1-9]\d{0,17}$/));
const localeSchema = pipe(string(), regex(/^[a-z]{2,8}(?:-[a-z0-9]{2,8}){0,3}$/i));
const telegramInitSchema = object({
  authDate: positiveInteger,
  hash: pipe(string(), regex(/^[0-9a-f]{64}$/i)),
});
const telegramUserSchema = object({ language_code: localeSchema });
const vkShape = object({
  appId: positiveInteger,
  userId: positiveInteger,
  platform: platformSchema,
  sign: pipe(string(), regex(/^[a-zA-Z0-9_-]{43}$/)),
});
const INVALID_LAUNCH = { kind: "error", reason: "invalid-launch" } as const;

const hasUniqueKeys = (parameters: URLSearchParams): boolean =>
  new Set(parameters.keys()).size === parameters.size;

const telegramLocale = (user: string | null): string | undefined => {
  if (!user) {
    return undefined;
  }

  try {
    const result = safeParse(telegramUserSchema, JSON.parse(user));

    return result.success ? result.output.language_code : undefined;
  } catch {
    return undefined;
  }
};

const telegramLaunch = (parameters: URLSearchParams): PlatformLaunch => {
  const version = safeParse(versionSchema, parameters.get("tgWebAppVersion"));
  const platform = safeParse(platformSchema, parameters.get("tgWebAppPlatform"));
  const initData = parameters.get("tgWebAppData");

  if (!version.success || !platform.success || !hasUniqueKeys(parameters)) {
    return INVALID_LAUNCH;
  }

  if (!initData) {
    return { kind: "telegram", version: version.output };
  }

  if (initData.length > MAX_LAUNCH_LENGTH) {
    return INVALID_LAUNCH;
  }

  const init = new URLSearchParams(initData);
  const result = safeParse(telegramInitSchema, {
    authDate: init.get("auth_date"),
    hash: init.get("hash"),
  });

  if (!result.success || !hasUniqueKeys(init)) {
    return INVALID_LAUNCH;
  }

  const locale = telegramLocale(init.get("user"));

  return {
    kind: "telegram",
    version: version.output,
    initData,
    ...(locale ? { locale } : {}),
  };
};

const isVkField = (key: string): boolean => key.startsWith("vk_") || key === "sign";

const vkLaunch = (rawQuery: string): PlatformLaunch => {
  const launchParams = rawQuery
    .split("&")
    .filter((pair) => Array.from(new URLSearchParams(pair).keys()).some(isVkField))
    .join("&");

  if (launchParams.length > MAX_LAUNCH_LENGTH) {
    return INVALID_LAUNCH;
  }

  const params = new URLSearchParams(launchParams);
  const result = safeParse(vkShape, {
    appId: params.get("vk_app_id"),
    userId: params.get("vk_user_id"),
    platform: params.get("vk_platform"),
    sign: params.get("sign"),
  });
  if (!result.success || !hasUniqueKeys(params)) {
    return INVALID_LAUNCH;
  }

  const timestamp = params.get("vk_ts");

  if (timestamp !== null && !safeParse(positiveInteger, timestamp).success) {
    return INVALID_LAUNCH;
  }

  const locale = safeParse(localeSchema, params.get("vk_language"));

  return {
    kind: "vk",
    launchParams,
    ...(locale.success ? { locale: locale.output } : {}),
  };
};

const TELEGRAM_MARKERS = [
  "tgWebAppData",
  "tgWebAppVersion",
  "tgWebAppPlatform",
  "tgWebAppThemeParams",
] as const;
const VK_MARKERS = ["vk_app_id", "vk_user_id", "vk_platform", "vk_ts"] as const;

const removeLaunchFields = (
  parameters: URLSearchParams,
  isLaunchField: (key: string) => boolean,
): void => {
  for (const key of new Set(parameters.keys())) {
    if (isLaunchField(key)) {
      parameters.delete(key);
    }
  }
};

export const prepareLaunch = (original: URL): PreparedLaunch => {
  const url = new URL(original.href);
  const fragment = url.hash.slice(1);
  const separator = fragment.indexOf("?");
  const anchor = separator === -1 ? "" : fragment.slice(0, separator);
  const hashParameters = new URLSearchParams(fragment.slice(separator + 1));

  const telegramHash = TELEGRAM_MARKERS.some((key) => hashParameters.has(key));
  const telegramQuery = TELEGRAM_MARKERS.some((key) => url.searchParams.has(key));
  const telegram = telegramHash || telegramQuery;
  const vk = VK_MARKERS.some((key) => url.searchParams.has(key));

  let launch: PlatformLaunch = { kind: "web" };

  if (telegram && vk) {
    launch = { kind: "error", reason: "ambiguous-launch" };
  } else if (telegramQuery) {
    launch = INVALID_LAUNCH;
  } else if (telegramHash) {
    launch = telegramLaunch(hashParameters);
  } else if (vk) {
    launch = vkLaunch(original.search.slice(1));
  }

  const isTelegramField = (key: string): boolean => key.startsWith("tgWebApp");

  if (
    Array.from(hashParameters.keys()).some(isTelegramField) ||
    hashParameters.has("vk_log")
  ) {
    removeLaunchFields(hashParameters, isTelegramField);
    hashParameters.delete("vk_log");

    const remaining = hashParameters.toString();
    url.hash = anchor && remaining ? `${anchor}?${remaining}` : anchor || remaining;
  }

  removeLaunchFields(url.searchParams, isTelegramField);

  if (Array.from(url.searchParams.keys()).some((key) => key.startsWith("vk_"))) {
    removeLaunchFields(url.searchParams, isVkField);
  }

  return { launch, url };
};
