import * as React from "react";
import { ArrowUpRight, Search } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { CATEGORY_LABELS, formatNumber } from "../lib/i18n";
import { getThemeSwatches } from "../lib/theme-swatches";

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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {vi ? "BẢN ĐỒ VẬT LIỆU & SẮC ĐỘ" : "MATERIAL & PALETTE SPECIMENS"}
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
            {vi
              ? `${catalog.stats.themeCount} Themes × Sáng/Tối = ${catalog.stats.modeCount} Chế độ`
              : `${catalog.stats.themeCount} Themes × Light/Dark = ${catalog.stats.modeCount} Modes`}
          </h1>
          <p className="mt-1.5 max-w-[62ch] text-[13px] text-muted-foreground">
            {vi
              ? "Mỗi thư viện cung cấp đúng 5 ngôn ngữ vật liệu riêng biệt kèm bảng màu OKLCH đặc trưng và liên kết mở trực tiếp trên Live Showcase."
              : "Every library ships 5 distinct visual identities with calibrated OKLCH palettes and direct links into its live showcase."}
          </p>
        </div>
        <div role="status" className="font-mono text-xs tabular-nums text-muted-foreground">
          {formatNumber(filtered.length, locale)} / {catalog.stats.themeCount} themes
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-border/80 bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground sm:top-2.5 sm:left-3"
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
              className="h-11 w-full rounded-lg border border-input bg-background pr-3 pl-10 text-base text-foreground placeholder:text-muted-foreground sm:h-9 sm:pl-9 sm:text-[13px]"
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
                  className={`inline-flex h-9 cursor-pointer items-center rounded-lg px-2.5 text-xs font-medium transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) active:scale-[0.94] motion-reduce:transition-none sm:h-8 ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {vi ? CATEGORY_LABELS[cat].vi : CATEGORY_LABELS[cat].en}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-3"
          role="group"
          aria-label={vi ? "Lọc theo thư viện" : "Filter by library"}
        >
          <button
            type="button"
            onClick={() => setSelectedLib("all")}
            aria-pressed={selectedLib === "all"}
            className={`inline-flex h-8 cursor-pointer items-center rounded-lg px-2.5 text-xs font-medium transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) active:scale-[0.94] motion-reduce:transition-none sm:h-7 ${
              selectedLib === "all"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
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
                className={`inline-flex h-8 cursor-pointer items-center rounded-lg px-2.5 text-xs font-medium transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) active:scale-[0.94] motion-reduce:transition-none sm:h-7 ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                {lib.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 35 Theme Specimen Cards with Authentic OKLCH Swatches */}
      {filtered.length === 0 ? (
        <div
          role="status"
          className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center"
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
            className="mt-4 inline-flex h-9 cursor-pointer items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-[opacity,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90 active:scale-[0.97]"
          >
            {vi ? "Xem đủ 35 themes" : "Show all 35 themes"}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => {
            const swatches = getThemeSwatches(t.id);
            return (
              <article
                key={t.id}
                className="flex min-w-0 flex-col rounded-2xl border border-border/80 bg-card p-4"
              >
                {/* Authentic 4-Color OKLCH Specimen Bar */}
                <div className="flex items-center justify-between gap-3">
                  <div
                    className="flex items-center gap-1.5"
                    aria-label={`${t.name} OKLCH palette`}
                  >
                    {swatches.map((color, idx) => (
                      <span
                        key={`${t.id}-sw-${idx}`}
                        style={{ backgroundColor: color }}
                        className="size-4 rounded-full ring-1 ring-inset ring-foreground/15"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="truncate font-mono text-[11px] text-muted-foreground">
                    {t.era}
                  </span>
                </div>

                {/* Subtle 4-band Material Strip */}
                <div
                  className="mt-3 grid h-1.5 grid-cols-4 overflow-hidden rounded-full ring-1 ring-inset ring-foreground/10"
                  aria-hidden="true"
                >
                  {swatches.map((color, idx) => (
                    <span
                      key={`${t.id}-bar-${idx}`}
                      style={{ backgroundColor: color }}
                      className="block h-full"
                    />
                  ))}
                </div>

                <div className="mt-3.5 flex items-baseline justify-between gap-2">
                  <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                    {t.name}
                  </h2>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {t.libName}
                  </span>
                </div>

                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {t.id} · Light &amp; Dark
                </p>

                <p className="mt-2.5 text-xs leading-[1.6] text-muted-foreground">
                  {vi ? t.traitsVi : t.traits}
                </p>

                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {vi
                        ? (CATEGORY_LABELS[t.category]?.vi ?? t.category)
                        : (CATEGORY_LABELS[t.category]?.en ?? t.category)}
                    </span>
                    <a
                      href={t.deepLinkUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/70 active:scale-[0.97] motion-reduce:transition-none"
                    >
                      <span>{vi ? "Mở Live" : "Open Live"}</span>
                      <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
