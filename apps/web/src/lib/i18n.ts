import type { Locale } from "../types/catalog";

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(value);
}

export function getPageTitle(page: string, locale: Locale): string {
  const vi = locale === "vi";
  switch (page) {
    case "explore":
      return vi
        ? "Khám phá 737 Components — trungtien-ui"
        : "Explore 737 Components — trungtien-ui";
    case "themes":
      return vi
        ? "35 Themes × Sáng/Tối — trungtien-ui"
        : "35 Themes × Light/Dark — trungtien-ui";
    case "compare":
      return vi
        ? "So sánh 7 Thư viện UI — trungtien-ui"
        : "Compare 7 UI Libraries — trungtien-ui";
    case "mcp":
      return vi
        ? "1 CLI, 1 MCP Server & 62 AI Skills — trungtien-ui"
        : "1 CLI, 1 MCP Server & 62 AI Skills — trungtien-ui";
    case "not-found":
      return vi ? "Không tìm thấy trang — trungtien-ui" : "Page Not Found — trungtien-ui";
    default:
      return vi
        ? "trungtien-ui — 7 Thế giới · 35 Themes · 737 Components · 1 CLI & MCP"
        : "trungtien-ui — 7 Worlds · 35 Themes · 737 Components · 1 CLI & MCP";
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
