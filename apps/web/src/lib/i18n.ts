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
        ? `Khám phá ${items} mục registry — Motifa`
        : `Explore ${items} registry items — Motifa`;
    case "themes":
      return vi
        ? `${themes} chủ đề màu & chất liệu — Motifa`
        : `${themes} Material & Color Themes — Motifa`;
    case "compare":
      return vi
        ? `So sánh ${libs} hệ thiết kế UI — Motifa`
        : `Compare ${libs} UI Design Systems — Motifa`;
    case "mcp":
      return vi
        ? `CLI, máy chủ MCP & ${skills} AI Skills — Motifa`
        : `CLI, MCP Server & ${skills} AI Skills — Motifa`;
    case "not-found":
      return vi ? "Không tìm thấy trang — Motifa" : "Page Not Found — Motifa";
    default:
      return vi
        ? `Motifa — Bàn chọn ${libs} hệ thiết kế UI cho React`
        : `Motifa — Design selection table for ${libs} React UI systems`;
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
  all: { vi: "Tất cả nhóm", en: "All groups" },
  foundation: { vi: "Nền tảng", en: "Foundation" },
  ui: { vi: "Base UI", en: "Base UI" },
  block: { vi: "Blocks & Studios", en: "Blocks & Studios" },
};
