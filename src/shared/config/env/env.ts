import { optional, parse, string } from "valibot";

interface Config {
  apiOrigin?: string;
}

export const readConfig = (
  raw: unknown,
  locationOrigin: string,
  development: boolean,
): Config => {
  const value = parse(optional(string()), raw);
  if (!value) return {};
  const url = new URL(value === "same-origin" ? locationOrigin : value);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const protocolAllowed =
    url.protocol === "https:" || (development && local && url.protocol === "http:");
  if (
    !protocolAllowed ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("Invalid public API origin");
  }
  return { apiOrigin: url.origin };
};
