import * as React from "react";
import { ArrowUpRight, Search } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { CATEGORY_LABELS, formatNumber } from "../lib/i18n";

interface ThemesPageProps {
  catalog: CatalogData;
  locale: Locale;
}

const CATEGORIES = ["all", "creative", "hardware", "editorial", "commercial", "public", "retro"] as const;

export function ThemesPage({ catalog, locale }: ThemesPageProps) {
  const [selectedLib, setSelectedLib] = React.useState("all");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");
  const vi = locale === "vi";

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.themes.filter((t) => {
      if (selectedLib !== "all" && t.lib !== selectedLib) return false;
      if (selectedCategory !== "all" && t.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.era.toLowerCase().includes(q) ||
        t.libName.toLowerCase().includes(q) ||
        t.traits.toLowerCase().includes(q) ||
        t.traitsVi.toLowerCase().includes(q)
      );
    });
  }, [catalog.themes, query, selectedCategory, selectedLib]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {vi
              ? `Ma trận ${catalog.stats.themeCount} Themes × Sáng/Tối = ${catalog.stats.modeCount} Chế độ`
              : `${catalog.stats.themeCount} Themes × Light/Dark = ${catalog.stats.modeCount} Visual Modes`}
          </h1>
          <p className="mt-1 max-w-[65ch] text-[13px] text-muted-foreground">
            {vi
              ? "Mỗi thư viện cung cấp đúng 5 ngôn ngữ vật liệu hoặc trường phái thẩm mỹ riêng biệt, hỗ trợ đầy đủ Sáng/Tối và mở trực tiếp trên Live Showcase."
              : "Every library ships 5 distinct material, era, or visual themes in both Light and Dark modes, each deep-linked straight to its live showcase."}
          </p>
        </div>
        <div role="status" className="font-mono text-xs tabular-nums text-muted-foreground">
          {formatNumber(filtered.length, locale)} / {catalog.stats.themeCount}{" "}
          {vi ? "themes" : "themes"}
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                vi
                  ? "Tìm theme theo vật liệu, kỷ nguyên (vd: risograph, woodblock, rams, civic-aaa)…"
                  : "Search themes by material or era (e.g. risograph, woodblock, rams, civic-aaa)…"
              }
              aria-label={vi ? "Tìm trong 35 themes" : "Search 35 themes"}
              className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-[13px] text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label={vi ? "Lọc theo nhu cầu" : "Filter by domain"}
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={`inline-flex h-8 cursor-pointer items-center rounded-lg border px-2.5 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  }`}
                >
                  {vi ? CATEGORY_LABELS[cat].vi : CATEGORY_LABELS[cat].en}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="mt-3 flex flex-wrap gap-1.5 border-t border-border pt-3"
          role="group"
          aria-label={vi ? "Lọc theo thư viện" : "Filter by library"}
        >
          <button
            type="button"
            onClick={() => setSelectedLib("all")}
            aria-pressed={selectedLib === "all"}
            className={`inline-flex h-7 cursor-pointer items-center rounded-lg border px-2.5 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
              selectedLib === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground hover:bg-muted"
            }`}
          >
            {vi ? "Tất cả 7 thư viện" : "All 7 libraries"}
          </button>
          {catalog.libraries.map((lib) => {
            const active = selectedLib === lib.slug;
            return (
              <button
                key={lib.slug}
                type="button"
                onClick={() => setSelectedLib(lib.slug)}
                aria-pressed={active}
                className={`inline-flex h-7 cursor-pointer items-center rounded-lg border px-2.5 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                {lib.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 35 Themes Grid */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center"
        >
          <p className="text-sm font-semibold text-foreground">
            {vi ? "Không tìm thấy theme khớp bộ lọc." : "No themes match the selected filters."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
              setSelectedLib("all");
            }}
            className="mt-3 inline-flex h-8 cursor-pointer items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90"
          >
            {vi ? "Xem đủ 35 themes" : "Show all 35 themes"}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <article
              key={t.id}
              className="flex flex-col rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
                  {t.libName}
                </span>
                <span className="text-[11px] text-muted-foreground">{t.era}</span>
              </div>

              <h2 className="mt-2.5 text-[15px] font-semibold tracking-tight text-foreground">
                {t.name}
              </h2>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                {t.id} · Light & Dark
              </p>

              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                {vi ? t.traitsVi : t.traits}
              </p>

              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <span className="kn-pill-info rounded-full px-2 py-0.5 text-[11px] font-medium">
                  {vi
                    ? (CATEGORY_LABELS[t.category]?.vi ?? t.category)
                    : (CATEGORY_LABELS[t.category]?.en ?? t.category)}
                </span>
                <a
                  href={t.deepLinkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted"
                >
                  <span>{vi ? "Mở Live Theme" : "Open Live Theme"}</span>
                  <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
