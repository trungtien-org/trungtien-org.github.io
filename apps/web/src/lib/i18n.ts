import type { CatalogData, Locale } from "../types/catalog";

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(value);
}

export function getPageTitle(
  page: string,
  locale: Locale,
  stats: CatalogData["stats"],
): string {
  const vi = locale === "vi";
  const items = formatNumber(stats.itemCount, locale);
  const libs = formatNumber(stats.libraryCount, locale);
  const themes = formatNumber(stats.themeCount, locale);
  const skills = formatNumber(stats.skillCount, locale);

  switch (page) {
    case "explore":
      return vi
        ? `Khám phá ${items} Components — trungtien-ui`
        : `Explore ${items} Components — trungtien-ui`;
    case "themes":
      return vi
        ? `${themes} Themes × Sáng/Tối — trungtien-ui`
        : `${themes} Themes × Light/Dark — trungtien-ui`;
    case "compare":
      return vi
        ? `So sánh ${libs} Thư viện UI — trungtien-ui`
        : `Compare ${libs} UI Libraries — trungtien-ui`;
    case "mcp":
      return vi
        ? `1 CLI, 1 MCP Server & ${skills} AI Skills — trungtien-ui`
        : `1 CLI, 1 MCP Server & ${skills} AI Skills — trungtien-ui`;
    case "not-found":
      return vi ? "Không tìm thấy trang — trungtien-ui" : "Page Not Found — trungtien-ui";
    default:
      return vi
        ? `trungtien-ui — ${libs} Thế giới · ${themes} Themes · ${items} Components · 1 CLI & MCP`
        : `trungtien-ui — ${libs} Worlds · ${themes} Themes · ${items} Components · 1 CLI & MCP`;
  }
}

export const CATEGORY_LABELS: Record<string, { vi: string; en: string }> = {
  all: { vi: "Tất cả", en: "All" },
  creative: { vi: "Sáng tạo", en: "Creative" },
  hardware: { vi: "Phần cứng", en: "Hardware" },
  editorial: { vi: "Biên tập", en: "Editorial" },
  commercial: { vi: "Thương mại", en: "Commercial" },
  public: { vi: "Công lập & Đại học", en: "Public & University" },
  retro: { vi: "Retro & Game", en: "Retro & Game" },
};

export const GROUP_LABELS: Record<string, { vi: string; en: string }> = {
  all: { vi: "Tất cả", en: "All" },
  foundation: { vi: "Nền tảng", en: "Foundation" },
  ui: { vi: "Base UI", en: "Base UI" },
  block: { vi: "Blocks & Studios", en: "Blocks & Studios" },
};
