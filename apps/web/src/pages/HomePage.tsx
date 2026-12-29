import * as React from "react";
import { ArrowRight, ArrowUpRight, Code2, ExternalLink, Search, Terminal } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { buildExploreHref } from "../lib/router";
import { formatNumber } from "../lib/i18n";
import { CopyButton } from "../components/CopyButton";

interface HomePageProps {
  catalog: CatalogData;
  locale: Locale;
  onNavigate: (to: string) => void;
}

export function HomePage({ catalog, locale, onNavigate }: HomePageProps) {
  const [heroQuery, setHeroQuery] = React.useState("");
  const [activeCompKey, setActiveCompKey] = React.useState(
    catalog.comparisons[0]?.key ?? "button",
  );
  const vi = locale === "vi";

  const activeComparison =
    catalog.comparisons.find((c) => c.key === activeCompKey) ?? catalog.comparisons[0];

  const liveMatchCount = React.useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return catalog.stats.itemCount;
    return catalog.items.filter(
      (i) =>
        i.id.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q),
    ).length;
  }, [catalog.items, catalog.stats.itemCount, heroQuery]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate(buildExploreHref({ q: heroQuery.trim() }));
  };

  const statItems = [
    {
      value: formatNumber(catalog.stats.libraryCount, locale),
      label: vi ? "Thư viện độc lập" : "Independent Libraries",
      note: vi ? "React 19 · Tailwind v4" : "React 19 · Tailwind v4",
    },
    {
      value: formatNumber(catalog.stats.themeCount, locale),
      label: vi ? "Themes × Sáng/Tối" : "Themes × Light/Dark",
      note: vi ? `${catalog.stats.modeCount} chế độ thị giác` : `${catalog.stats.modeCount} visual modes`,
    },
    {
      value: formatNumber(catalog.stats.itemCount, locale),
      label: vi ? "Shadcn Registry Items" : "Shadcn Registry Items",
      note: vi ? "Copy trực tiếp mã nguồn" : "Direct source ownership",
    },
    {
      value: formatNumber(catalog.stats.skillCount, locale),
      label: vi ? "Modular AI Skills" : "Modular AI Skills",
      note: vi ? "1 CLI · 1 stdio MCP" : "1 CLI · 1 stdio MCP",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <section aria-labelledby="hero-heading" className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          <span>
            {vi
              ? "Hệ sinh thái UI hợp nhất · 0px lock-in · MIT Open Source"
              : "Unified UI Ecosystem · 0px lock-in · MIT Open Source"}
          </span>
        </div>

        <h1
          id="hero-heading"
          className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
        >
          {vi
            ? "7 Thế giới Thẩm mỹ. 35 Themes. 737 Components."
            : "7 Aesthetic Worlds. 35 Themes. 737 Components."}
        </h1>

        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          {vi
            ? "Mái nhà chung cho toàn bộ 7 thư viện UI độc lập của trungtien-org — từ 8-bit pixel, phần cứng Dieter Rams, giấy in Risograph, tranh Đông Hồ, kính quang học, lưới Thụy Sĩ tới chuẩn dịch vụ công WCAG AAA. Cài từng component qua shadcn CLI hoặc kết nối 1 MCP Server duy nhất."
            : "One quiet discovery hub for all 7 independent trungtien-org UI libraries — from 8-bit pixel, Dieter Rams hardware, Risograph print, Đông Hồ woodblock, optical glass, and Swiss grids to WCAG AAA civic portals. Install any component via shadcn CLI or connect one unified MCP Server."}
        </p>

        {/* Inline Global 737 Search */}
        <form
          onSubmit={handleHeroSearch}
          className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder={
                vi
                  ? "Tìm trong 737 components (vd: kanban, optical, knob, decree, 404)…"
                  : "Search 737 components (e.g. kanban, optical, knob, decree, 404)…"
              }
              aria-label={vi ? "Tìm trong toàn bộ 737 components" : "Search across all 737 components"}
              className="h-9 w-full rounded-lg border border-input bg-card pr-14 pl-9 text-[13px] text-foreground placeholder:text-muted-foreground transition-[border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) focus-visible:border-ring"
            />
            <span className="pointer-events-none absolute top-2 right-3 font-mono text-xs tabular-nums text-muted-foreground">
              {formatNumber(liveMatchCount, locale)}
            </span>
          </div>
          <button
            type="submit"
            className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-[13px] font-medium text-primary-foreground transition-[opacity] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90"
          >
            <span>{vi ? "Khám phá 737" : "Explore 737"}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
          <a
            href="/mcp"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate("/mcp");
            }}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted"
          >
            <Terminal className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>{vi ? "1 CLI & MCP" : "1 CLI & MCP"}</span>
          </a>
        </form>
      </section>

      {/* Real Stats Strip */}
      <section aria-label={vi ? "Chỉ số hệ sinh thái" : "Ecosystem metrics"} className="mt-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {statItems.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border bg-card px-4 py-3.5"
            >
              <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{stat.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7 Worlds Gallery */}
      <section aria-labelledby="worlds-heading" className="mt-14">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              id="worlds-heading"
              className="text-xl font-semibold tracking-tight text-foreground"
            >
              {vi ? "7 Thế giới Thư viện Độc lập" : "7 Independent UI Worlds"}
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {vi
                ? "Mỗi thư viện sống tại repo & URL riêng, không xung đột CSS/bundle — chọn đúng chất liệu cho sản phẩm của bạn."
                : "Each library lives in its own clean repo and subpath URL with zero CSS or bundle collision."}
            </p>
          </div>
          <a
            href="/compare"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate("/compare");
            }}
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-primary hover:underline"
          >
            <span>{vi ? "Bảng chọn thư viện theo bài toán" : "Open library decision matrix"}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {catalog.libraries.map((lib) => (
            <article
              key={lib.slug}
              className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
            >
              {/* Real Showcase Screenshot */}
              <a
                href={lib.liveUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${lib.name} — ${vi ? "Mở Live Showcase" : "Open Live Showcase"}`}
                className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-border bg-muted"
              >
                <img
                  src={lib.heroImage}
                  alt={`${lib.name} showcase preview`}
                  width={960}
                  height={600}
                  loading="lazy"
                  className="size-full object-cover object-top transition-[transform] duration-(--kn-dur) ease-(--kn-ease-out) group-hover:scale-[1.015]"
                />
              </a>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
                      {lib.name}
                    </h3>
                    <span className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                      v{lib.version}
                    </span>
                  </div>
                  <span className="kn-pill-info rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                    {vi ? lib.badgeVi : lib.badge}
                  </span>
                </div>

                <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">
                  {vi ? lib.taglineVi : lib.tagline}
                </p>

                {/* 5 Theme Chips */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {lib.themes.map((t) => (
                    <a
                      key={t.id}
                      href={t.deepLinkUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-6 items-center rounded-md border border-border bg-muted/50 px-2 font-mono text-[11px] text-foreground transition-[background-color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted"
                    >
                      {t.theme}
                    </a>
                  ))}
                </div>

                {/* Real Counts */}
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/35 px-3 py-2 text-center">
                  <div>
                    <div className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                      {lib.itemCount}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {vi ? "Items" : "Items"}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                      {lib.iconCount}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {vi ? "Icons" : "Icons"}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                      {lib.skillCount}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {vi ? "AI Skills" : "AI Skills"}
                    </div>
                  </div>
                </div>

                {/* Highlights */}
                <ul className="mt-3.5 space-y-1 text-xs text-muted-foreground">
                  {(vi ? lib.highlightsVi : lib.highlights).map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground"
                        aria-hidden="true"
                      />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>

                {/* Quick Add + Actions */}
                <div className="mt-auto pt-4">
                  <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5">
                    <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground">
                      {lib.quickAddCmd}
                    </code>
                    <CopyButton
                      text={lib.quickAddCmd}
                      size="xs"
                      ariaLabel={
                        vi
                          ? `Sao chép lệnh cài ${lib.name}`
                          : `Copy install command for ${lib.name}`
                      }
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <a
                      href={lib.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-[opacity] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90"
                    >
                      <span>{vi ? "Mở Live Showcase" : "Live Showcase"}</span>
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={buildExploreHref({ lib: lib.slug })}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        onNavigate(buildExploreHref({ lib: lib.slug }));
                      }}
                      className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted"
                    >
                      <span>{vi ? `${lib.itemCount} mục` : `${lib.itemCount} items`}</span>
                    </a>
                    <a
                      href={lib.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${lib.name} GitHub Repository`}
                      className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted hover:text-foreground"
                    >
                      <Code2 className="size-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}

          {/* 8th Companion Card: Unified CLI & Single MCP Server */}
          <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
                    <Terminal className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
                      {vi ? "1 CLI & 1 MCP Server" : "1 CLI & 1 MCP Server"}
                    </h3>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      @trungtien-org/ui-cli v{catalog.version}
                    </p>
                  </div>
                </div>
                <span className="kn-pill-success rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                  {vi ? "Gắn 1 lần · Dùng cả 7" : "Wire Once · Use All 7"}
                </span>
              </div>

              <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
                {vi
                  ? "Cài đặt bất kỳ component nào trong 737 mục bằng một dòng lệnh thống nhất hoặc gắn một stdio MCP server duy nhất cho Claude Desktop, Cursor, Windsurf và Antigravity."
                  : "Install any of the 737 items with one unified CLI or attach a single zero-dependency stdio MCP server to Claude Desktop, Cursor, Windsurf, and Antigravity."}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/35 px-3 py-2 text-center">
                <div>
                  <div className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                    8
                  </div>
                  <div className="text-[11px] text-muted-foreground">MCP Tools</div>
                </div>
                <div>
                  <div className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                    3
                  </div>
                  <div className="text-[11px] text-muted-foreground">Resources</div>
                </div>
                <div>
                  <div className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                    {catalog.stats.skillCount}
                  </div>
                  <div className="text-[11px] text-muted-foreground">AI Skills</div>
                </div>
              </div>

              <pre className="mt-4 overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground">
                <code>{`trungtien-ui libs
trungtien-ui search kanban
trungtien-ui add prism-ui/optical-card
trungtien-ui mcp`}</code>
              </pre>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href="/mcp"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate("/mcp");
                }}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-[opacity] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90"
              >
                <span>{vi ? "Xem cấu hình MCP & 62 Skills" : "Open MCP Setup & 62 Skills"}</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-card px-3 font-mono text-xs font-medium text-foreground transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted"
              >
                llms.txt
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* Cross-World Comparator */}
      {activeComparison ? (
        <section aria-labelledby="compare-worlds-heading" className="mt-16">
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-medium text-primary">
                  {vi ? "1 COMPONENT · 7 CÁCH CHẾ TÁC" : "1 COMPONENT · 7 CRAFTS"}
                </p>
                <h2
                  id="compare-worlds-heading"
                  className="mt-1 text-xl font-semibold tracking-tight text-foreground"
                >
                  {vi ? "So sánh Chéo 7 Thế giới" : "Cross-World Component Comparator"}
                </h2>
                <p className="mt-1 max-w-[64ch] text-[13px] text-muted-foreground">
                  {vi ? activeComparison.summaryVi : activeComparison.summary}
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                7 / 7 {vi ? "thư viện" : "libraries"}
              </span>
            </div>

            {/* Concept Selector Pills */}
            <div
              className="mt-4 flex flex-wrap gap-1.5"
              role="tablist"
              aria-label={vi ? "Chọn component so sánh chéo" : "Select component to compare"}
            >
              {catalog.comparisons.map((comp) => {
                const selected = comp.key === activeComparison.key;
                return (
                  <button
                    key={comp.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveCompKey(comp.key)}
                    className={`inline-flex h-8 cursor-pointer items-center rounded-lg border px-3 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {vi ? comp.labelVi : comp.label}
                  </button>
                );
              })}
            </div>

            {/* 7 Implementations Grid */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {activeComparison.entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex min-w-0 flex-col rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
                      {entry.libName}
                    </span>
                    <a
                      href={entry.docsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      <span>{vi ? "Docs live" : "Live docs"}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <p className="mt-2.5 text-[14px] font-semibold tracking-tight text-foreground">
                    {entry.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {entry.id}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {entry.description}
                  </p>

                  <div className="mt-auto pt-3">
                    <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5">
                      <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground">
                        {entry.installCmd}
                      </code>
                      <CopyButton
                        text={entry.installCmd}
                        size="xs"
                        ariaLabel={
                          vi
                            ? `Sao chép lệnh cài ${entry.id}`
                            : `Copy install command for ${entry.id}`
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
