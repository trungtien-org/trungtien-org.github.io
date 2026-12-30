import * as React from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { GROUP_LABELS, formatNumber } from "../lib/i18n";
import { CopyButton } from "../components/CopyButton";

interface ExplorePageProps {
  catalog: CatalogData;
  locale: Locale;
  initialSearch: string;
}

const PAGE_SIZE = 36;

export function ExplorePage({ catalog, locale, initialSearch }: ExplorePageProps) {
  const initialParams = React.useMemo(() => new URLSearchParams(initialSearch), [initialSearch]);
  const [query, setQuery] = React.useState(() => initialParams.get("q") ?? "");
  const [selectedLib, setSelectedLib] = React.useState(() => initialParams.get("lib") ?? "all");
  const [selectedGroup, setSelectedGroup] = React.useState(
    () => initialParams.get("group") ?? "all",
  );
  const [cmdMode, setCmdMode] = React.useState<"shadcn" | "cli">("shadcn");
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const vi = locale === "vi";

  React.useEffect(() => {
    const sp = new URLSearchParams(initialSearch);
    const q = sp.get("q");
    const lib = sp.get("lib");
    const group = sp.get("group");
    if (q !== null) setQuery(q);
    if (lib !== null) setSelectedLib(lib);
    if (group !== null) setSelectedGroup(group);
  }, [initialSearch]);

  React.useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, selectedLib, selectedGroup]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.items.filter((item) => {
      if (selectedLib !== "all" && item.lib !== selectedLib) return false;
      if (selectedGroup !== "all" && item.group !== selectedGroup) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.libName.toLowerCase().includes(q)
      );
    });
  }, [catalog.items, query, selectedLib, selectedGroup]);

  const shownItems = filtered.slice(0, visibleCount);
  const remaining = filtered.length - shownItems.length;

  const librariesSorted = React.useMemo(
    () => [...catalog.libraries].sort((a, b) => b.itemCount - a.itemCount),
    [catalog.libraries],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {vi ? "DANH MỤC HỢP NHẤT" : "UNIFIED REGISTRY"}
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
            {vi
              ? `Khám phá ${formatNumber(catalog.stats.itemCount, locale)} Components`
              : `Explore ${formatNumber(catalog.stats.itemCount, locale)} Components`}
          </h1>
          <p className="mt-1.5 max-w-[60ch] text-[13px] text-muted-foreground">
            {vi
              ? "Lọc tức thì trên cả 7 thư viện, chuyển đổi nhanh giữa lệnh shadcn và trungtien-ui CLI."
              : "Instant filter across all 7 libraries with one-click switching between shadcn and unified CLI commands."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center rounded-lg border border-border/80 bg-card p-0.5"
            role="group"
            aria-label={vi ? "Định dạng lệnh cài đặt" : "Install command format"}
          >
            <button
              type="button"
              onClick={() => setCmdMode("shadcn")}
              aria-pressed={cmdMode === "shadcn"}
              className={`h-7 cursor-pointer rounded-md px-2.5 font-mono text-[11px] font-medium transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                cmdMode === "shadcn"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              shadcn
            </button>
            <button
              type="button"
              onClick={() => setCmdMode("cli")}
              aria-pressed={cmdMode === "cli"}
              className={`h-7 cursor-pointer rounded-md px-2.5 font-mono text-[11px] font-medium transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                cmdMode === "cli"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              cli
            </button>
          </div>

          <div role="status" className="font-mono text-xs tabular-nums text-muted-foreground">
            {formatNumber(shownItems.length, locale)} / {formatNumber(filtered.length, locale)}
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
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
                  ? "Lọc theo tên, slug, thư viện hoặc mô tả…"
                  : "Filter by name, slug, library, or description…"
              }
              aria-label={
                vi
                  ? `Tìm kiếm trong ${formatNumber(catalog.stats.itemCount, locale)} components`
                  : `Search across ${formatNumber(catalog.stats.itemCount, locale)} components`
              }
              className="h-11 w-full rounded-lg border border-input bg-background pr-10 pl-10 text-base text-foreground placeholder:text-muted-foreground sm:h-9 sm:pr-9 sm:pl-9 sm:text-[13px]"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={vi ? "Xóa từ khóa tìm kiếm" : "Clear search query"}
                className="absolute top-2 right-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground sm:top-1.5 sm:right-1.5 sm:size-6"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label={vi ? "Lọc theo nhóm" : "Filter by group"}
          >
            {(["all", "foundation", "ui", "block"] as const).map((g) => {
              const active = selectedGroup === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGroup(g)}
                  aria-pressed={active}
                  className={`inline-flex h-9 cursor-pointer items-center rounded-lg px-3 text-xs font-medium transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) active:scale-[0.94] motion-reduce:transition-none sm:h-8 ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {vi ? GROUP_LABELS[g].vi : GROUP_LABELS[g].en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Library Filter Strip */}
        <div
          className="mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-3"
          role="group"
          aria-label={vi ? "Lọc theo thư viện" : "Filter by library"}
        >
          <button
            type="button"
            onClick={() => setSelectedLib("all")}
            aria-pressed={selectedLib === "all"}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) active:scale-[0.94] motion-reduce:transition-none sm:h-7 ${
              selectedLib === "all"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            }`}
          >
            <span>{vi ? "Tất cả" : "All"}</span>
            <span className="font-mono text-[11px] tabular-nums opacity-75">
              {catalog.stats.itemCount}
            </span>
          </button>

          {librariesSorted.map((lib) => {
            const active = selectedLib === lib.slug;
            return (
              <button
                key={lib.slug}
                type="button"
                onClick={() => setSelectedLib(lib.slug)}
                aria-pressed={active}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) active:scale-[0.94] motion-reduce:transition-none sm:h-7 ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                <span>{lib.slug}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-75">
                  {lib.itemCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Component Cards (Single command well, max 1 bordered layer) */}
      {shownItems.length === 0 ? (
        <div
          role="status"
          className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center"
        >
          <p className="text-sm font-semibold text-foreground">
            {vi
              ? "Không có component nào khớp bộ lọc hiện tại."
              : "No components match your current filter."}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {vi
              ? "Đặt lại bộ lọc hoặc thử từ khóa ngắn hơn như button, table, kanban, ai-agent."
              : "Reset your filters or try a broader keyword like button, table, kanban, or ai-agent."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedLib("all");
              setSelectedGroup("all");
            }}
            className="mt-4 inline-flex h-9 cursor-pointer items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-[opacity,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90 active:scale-[0.97]"
          >
            {vi ? "Đặt lại bộ lọc" : "Reset filters"}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shownItems.map((item) => {
              const activeCmd = cmdMode === "shadcn" ? item.installCmd : item.cliCmd;
              return (
                <article
                  key={item.id}
                  className="flex min-w-0 flex-col rounded-2xl border border-border/80 bg-card p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                      <span className="truncate font-medium text-foreground">{item.lib}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">
                        {vi ? GROUP_LABELS[item.group].vi : GROUP_LABELS[item.group].en}
                      </span>
                    </div>
                    <a
                      href={item.docsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                    >
                      <span>Docs</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <h2 className="mt-2.5 text-[14px] font-semibold tracking-[-0.01em] text-foreground">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{item.id}</p>
                  <p className="mt-2 line-clamp-2 text-xs leading-[1.55] text-muted-foreground">
                    {item.description}
                  </p>

                  {/* Single Quiet Command Well */}
                  <div className="mt-auto pt-4">
                    <div className="flex min-w-0 items-center justify-between gap-1.5 rounded-lg bg-muted/55 py-1 pr-1 pl-2.5">
                      <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground">
                        {activeCmd}
                      </code>
                      <CopyButton
                        text={activeCmd}
                        size="xs"
                        ariaLabel={
                          vi
                            ? `Sao chép lệnh cài ${item.id}`
                            : `Copy install command for ${item.id}`
                        }
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {remaining > 0 ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-5 text-[13px] font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 active:scale-[0.97] motion-reduce:transition-none sm:h-9"
              >
                <span>
                  {vi
                    ? `Tải thêm ${formatNumber(Math.min(PAGE_SIZE, remaining), locale)} mục (còn ${formatNumber(remaining, locale)})`
                    : `Load ${formatNumber(Math.min(PAGE_SIZE, remaining), locale)} more (${formatNumber(remaining, locale)} remaining)`}
                </span>
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
