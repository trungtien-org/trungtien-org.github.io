import type { RoutePage } from "../types/catalog";

export interface RouteMatch {
  page: RoutePage;
  pathname: string;
  search: string;
}

export function matchRoute(pathname: string, search = ""): RouteMatch {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/") return { page: "home", pathname: "/", search };
  if (clean === "/explore") return { page: "explore", pathname: "/explore", search };
  if (clean === "/themes") return { page: "themes", pathname: "/themes", search };
  if (clean === "/compare") return { page: "compare", pathname: "/compare", search };
  if (clean === "/mcp") return { page: "mcp", pathname: "/mcp", search };
  return { page: "not-found", pathname: clean, search };
}

export function buildExploreHref(params: {
  q?: string;
  lib?: string;
  group?: string;
  preview?: boolean;
}): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.lib && params.lib !== "all") sp.set("lib", params.lib);
  if (params.group && params.group !== "all") sp.set("group", params.group);
  if (params.preview) sp.set("preview", "1");
  const qs = sp.toString();
  return qs ? `/explore?${qs}` : "/explore";
}
