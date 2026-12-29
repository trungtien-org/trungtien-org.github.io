import * as React from "react";
import { ArrowUpRight, Search, Terminal, X } from "lucide-react";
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {vi
              ? `Khám phá toàn bộ ${formatNumber(catalog.stats.itemCount, locale)} Components`
              : `Explore All ${formatNumber(catalog.stats.itemCount, locale)} Components`}
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {vi
              ? "Tìm kiếm tức thì trên cả 7 thư viện, sao chép lệnh shadcn hoặc CLI thống nhất và mở thẳng tài liệu sống."
              : "Instant search across all 7 libraries with 1-click shadcn or unified CLI copy and direct live docs."}
          </p>
        </div>
        <div
          role="status"
          className="font-mono text-xs tabular-nums text-muted-foreground"
        >
          {vi
            ? `Đang hiển thị ${formatNumber(shownItems.length, locale)} / ${formatNumber(filtered.length, locale)} kết quả`
            : `Showing ${formatNumber(shownItems.length, locale)} of ${formatNumber(filtered.length, locale)} results`}
        </div>
      </div>

      {/* Filter Toolbar */}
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
                  ? "Lọc theo tên, slug, thư viện hoặc mô tả…"
                  : "Filter by name, slug, library, or description…"
              }
              aria-label={vi ? "Tìm kiếm trong 737 components" : "Search across 737 components"}
              className="h-9 w-full rounded-lg border border-input bg-background pr-9 pl-9 text-[13px] text-foreground placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={vi ? "Xóa từ khóa tìm kiếm" : "Clear search query"}
                className="absolute top-1.5 right-1.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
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
                  className={`inline-flex h-8 cursor-pointer items-center rounded-lg border px-2.5 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  }`}
                >
                  {vi ? GROUP_LABELS[g].vi : GROUP_LABELS[g].en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Library Filter Chips */}
        <div
          className="mt-3 flex flex-wrap gap-1.5 border-t border-border pt-3"
          role="group"
          aria-label={vi ? "Lọc theo thư viện" : "Filter by library"}
        >
          <button
            type="button"
            onClick={() => setSelectedLib("all")}
            aria-pressed={selectedLib === "all"}
            className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
              selectedLib === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground hover:bg-muted"
            }`}
          >
            <span>{vi ? "Tất cả" : "All"}</span>
            <span className="font-mono text-[11px] tabular-nums opacity-85">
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
                className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                <span>{lib.slug}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-85">
                  {lib.itemCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {shownItems.length === 0 ? (
        <div
          role="status"
          className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center"
        >
          <p className="text-sm font-semibold text-foreground">
            {vi ? "Không có component nào khớp bộ lọc hiện tại." : "No components match your current filter."}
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
            className="mt-4 inline-flex h-8 cursor-pointer items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90"
          >
            {vi ? "Đặt lại bộ lọc" : "Reset filters"}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shownItems.map((item) => (
              <article
                key={item.id}
                className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
                      {item.lib}
                    </span>
                    <span className="rounded-md bg-muted/60 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                      {vi ? GROUP_LABELS[item.group].vi : GROUP_LABELS[item.group].en}
                    </span>
                  </div>
                  <a
                    href={item.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-primary hover:underline"
                  >
                    <span>Docs</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </div>

                <h2 className="mt-2.5 text-[14px] font-semibold tracking-tight text-foreground">
                  {item.title}
                </h2>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {item.id}
                </p>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>

                <div className="mt-auto space-y-2 pt-3.5">
                  <div className="flex min-w-0 items-center justify-between gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5">
                    <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground">
                      {item.installCmd}
                    </code>
                    <CopyButton
                      text={item.installCmd}
                      size="xs"
                      ariaLabel={
                        vi
                          ? `Sao chép lệnh shadcn cho ${item.id}`
                          : `Copy shadcn command for ${item.id}`
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-[11px] text-muted-foreground">
                      <Terminal className="size-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.cliCmd}</span>
                    </span>
                    <CopyButton
                      text={item.cliCmd}
                      size="xs"
                      label="CLI"
                      copiedLabel={vi ? "Đã chép" : "Copied"}
                      ariaLabel={
                        vi
                          ? `Sao chép lệnh trungtien-ui CLI cho ${item.id}`
                          : `Copy trungtien-ui CLI command for ${item.id}`
                      }
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>

          {remaining > 0 ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-4 text-[13px] font-medium text-foreground transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted"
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
