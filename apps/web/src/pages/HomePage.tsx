import * as React from "react";
import { ArrowRight, ArrowUpRight, Search, Terminal } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { buildExploreHref } from "../lib/router";
import { formatNumber } from "../lib/i18n";
import { CopyButton } from "../components/CopyButton";

interface HomePageProps {
  catalog: CatalogData;
  locale: Locale;
  onNavigate: (to: string) => void;
}

const CLI_SNIPPET = `trungtien-ui libs
trungtien-ui search kanban
trungtien-ui add prism-ui/optical-card
trungtien-ui mcp`;

const MCP_SNIPPET = `{
  "mcpServers": {
    "trungtien-ui": {
      "command": "npx",
      "args": ["-y", "@trungtien-org/ui-cli", "mcp"]
    }
  }
}`;

export function HomePage({ catalog, locale, onNavigate }: HomePageProps) {
  const [heroQuery, setHeroQuery] = React.useState("");
  const [activeCompKey, setActiveCompKey] = React.useState(
    catalog.comparisons[0]?.key ?? "button",
  );
  const [codeTab, setCodeTab] = React.useState<"cli" | "mcp">("cli");
  const vi = locale === "vi";
  const formattedItemCount = formatNumber(catalog.stats.itemCount, locale);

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

  const leadLibrary = catalog.libraries[0];
  const galleryLibraries = catalog.libraries.slice(1);

  const metricRail = [
    {
      value: formatNumber(catalog.stats.libraryCount, locale),
      label: vi ? "Thư viện độc lập" : "Libraries",
    },
    {
      value: `${formatNumber(catalog.stats.themeCount, locale)} / ${formatNumber(catalog.stats.modeCount, locale)}`,
      label: vi ? "Themes / Chế độ" : "Themes / Modes",
    },
    {
      value: formatNumber(catalog.stats.itemCount, locale),
      label: "Components",
    },
    {
      value: formatNumber(catalog.stats.skillCount, locale),
      label: "AI Skills",
    },
    {
      value: formatNumber(catalog.stats.iconCount, locale),
      label: "Icons",
    },
  ];

  const activeSnippet = codeTab === "cli" ? CLI_SNIPPET : MCP_SNIPPET;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16">
      {/* Editorial Hero */}
      <section aria-labelledby="hero-heading">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {vi
            ? "TRUNGTIEN-ORG · REACT 19 & TAILWIND V4 · MIT OPEN SOURCE"
            : "TRUNGTIEN-ORG · REACT 19 & TAILWIND V4 · MIT OPEN SOURCE"}
        </p>

        <h1
          id="hero-heading"
          className="mt-4 max-w-[24ch] text-3xl font-semibold tracking-[-0.03em] leading-[1.08] text-foreground sm:text-[42px]"
        >
          {vi
            ? `${catalog.stats.libraryCount} Thế giới Thẩm mỹ. ${catalog.stats.themeCount} Themes. ${formattedItemCount} Components.`
            : `${catalog.stats.libraryCount} Aesthetic Worlds. ${catalog.stats.themeCount} Themes. ${formattedItemCount} Components.`}
        </h1>

        <p className="mt-4 max-w-[58ch] text-[14px] leading-[1.6] text-muted-foreground sm:text-[15px]">
          {vi
            ? "Cổng khám phá hợp nhất cho 7 thư viện UI độc lập — từ 8-bit pixel, phần cứng Dieter Rams, giấy Risograph, kính quang học tới dịch vụ công WCAG AAA."
            : "One quiet editorial hub for 7 independent UI libraries — from 8-bit pixel, Dieter Rams hardware, Risograph print, and optical glass to WCAG AAA civic portals."}
        </p>

        {/* Single Search Bar + Monochrome CTAs */}
        <form
          onSubmit={handleHeroSearch}
          className="mt-7 flex max-w-3xl flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder={
                vi
                  ? `Tìm trong ${formattedItemCount} components (kanban, optical, knob)…`
                  : `Search ${formattedItemCount} components (kanban, optical, knob)…`
              }
              aria-label={
                vi
                  ? `Tìm trong toàn bộ ${formattedItemCount} components`
                  : `Search across all ${formattedItemCount} components`
              }
              className="h-11 w-full rounded-lg border border-input bg-card pr-14 pl-10 text-base text-foreground placeholder:text-muted-foreground transition-[border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) focus-visible:border-ring sm:text-[14px]"
            />
            <span className="pointer-events-none absolute top-3.5 right-3.5 font-mono text-xs tabular-nums text-muted-foreground">
              {formatNumber(liveMatchCount, locale)}
            </span>
          </div>

          <button
            type="submit"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-[opacity,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90 active:scale-[0.97] motion-reduce:transition-none"
          >
            <span>{vi ? `Khám phá ${formattedItemCount}` : `Explore ${formattedItemCount}`}</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>

          <a
            href="/mcp"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate("/mcp");
            }}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-[13px] font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 active:scale-[0.97] motion-reduce:transition-none"
          >
            <Terminal className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>CLI &amp; MCP</span>
          </a>
        </form>

        {/* Hairline Metric Rail (Zero boxed KPI cards) */}
        <dl
          aria-label={vi ? "Chỉ số hệ sinh thái" : "Ecosystem metrics"}
          className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border/70 py-4 sm:grid-cols-5 sm:gap-x-0 sm:gap-y-0 sm:divide-x sm:divide-border/70"
        >
          {metricRail.map((m, idx) => (
            <div
              key={m.label}
              className={idx === 0 ? "sm:pr-6" : "sm:px-6"}
            >
              <dt className="text-[12px] text-muted-foreground">{m.label}</dt>
              <dd className="mt-1 font-mono text-[20px] font-semibold tracking-tight tabular-nums text-foreground">
                {m.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 7 Aesthetic Worlds — Editorial Gallery */}
      <section aria-labelledby="worlds-heading" className="mt-16">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {vi ? "BỘ SƯU TẬP 7 THẾ GIỚI" : "SEVEN VISUAL WORLDS"}
            </p>
            <h2
              id="worlds-heading"
              className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground"
            >
              {vi ? "7 Thư viện UI Độc lập" : "7 Independent UI Libraries"}
            </h2>
          </div>

          <a
            href="/compare"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate("/compare");
            }}
            className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
          >
            <span>{vi ? "So sánh theo bài toán" : "Compare by use case"}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Lead Flagship Split Card (Library #1 — eliminates odd 7-card orphan) */}
        {leadLibrary ? (
          <article className="mt-6 grid overflow-hidden rounded-2xl border border-border/80 bg-card p-2 lg:grid-cols-12 lg:items-stretch">
            <a
              href={leadLibrary.liveUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${leadLibrary.name} — ${vi ? "Mở Live Showcase" : "Open Live Showcase"}`}
              className="block aspect-[16/10] w-full overflow-hidden rounded-lg bg-muted ring-1 ring-inset ring-foreground/8 lg:col-span-7 lg:aspect-auto lg:min-h-[320px]"
            >
              <img
                src={leadLibrary.heroImage}
                alt={`${leadLibrary.name} showcase preview`}
                width={960}
                height={600}
                className="size-full object-cover object-top"
              />
            </a>

            <div className="flex min-w-0 flex-col justify-between p-4 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">
                      {leadLibrary.name}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      v{leadLibrary.version}
                    </span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {leadLibrary.itemCount} {vi ? "mục" : "items"} · 5 themes
                  </span>
                </div>

                <p className="mt-3 text-[13px] leading-[1.6] text-muted-foreground">
                  {vi ? leadLibrary.taglineVi : leadLibrary.tagline}
                </p>

                <dl className="mt-5 grid grid-cols-3 divide-x divide-border/60 border-y border-border/60 py-3">
                  <div className="pr-3">
                    <dt className="text-[11px] text-muted-foreground">Items</dt>
                    <dd className="mt-0.5 font-mono text-[14px] font-semibold tabular-nums text-foreground">
                      {leadLibrary.itemCount}
                    </dd>
                  </div>
                  <div className="px-3">
                    <dt className="text-[11px] text-muted-foreground">Pixel Icons</dt>
                    <dd className="mt-0.5 font-mono text-[14px] font-semibold tabular-nums text-foreground">
                      {leadLibrary.iconCount}
                    </dd>
                  </div>
                  <div className="pl-3">
                    <dt className="text-[11px] text-muted-foreground">AI Skills</dt>
                    <dd className="mt-0.5 font-mono text-[14px] font-semibold tabular-nums text-foreground">
                      {leadLibrary.skillCount}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 border-t border-border/60 pt-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted-foreground">
                  {leadLibrary.themes.map((t, idx) => (
                    <React.Fragment key={t.id}>
                      {idx > 0 ? <span aria-hidden="true">·</span> : null}
                      <a
                        href={t.deepLinkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground hover:underline underline-offset-4"
                      >
                        {t.theme}
                      </a>
                    </React.Fragment>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href={leadLibrary.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-[opacity,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90 active:scale-[0.97] motion-reduce:transition-none"
                  >
                    <span>Live</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={buildExploreHref({ lib: leadLibrary.slug })}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate(buildExploreHref({ lib: leadLibrary.slug }));
                    }}
                    className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 active:scale-[0.97] motion-reduce:transition-none"
                  >
                    {vi ? "Khám phá" : "Explore"}
                  </a>
                </div>
              </div>
            </div>
          </article>
        ) : null}

        {/* Balanced 3x2 / 2x3 Gallery for the Remaining 6 Worlds (3 clean layers per card) */}
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {galleryLibraries.map((lib) => (
            <article
              key={lib.slug}
              className="flex min-w-0 flex-col rounded-2xl border border-border/80 bg-card p-2"
            >
              {/* Layer 1: Concentric 8px (16px - 8px) Real Screenshot */}
              <a
                href={lib.liveUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${lib.name} — ${vi ? "Mở Live Showcase" : "Open Live Showcase"}`}
                className="block aspect-[16/10] w-full overflow-hidden rounded-lg bg-muted ring-1 ring-inset ring-foreground/8"
              >
                <img
                  src={lib.heroImage}
                  alt={`${lib.name} showcase preview`}
                  width={960}
                  height={600}
                  loading="lazy"
                  className="size-full object-cover object-top"
                />
              </a>

              {/* Layer 2: Identity + Single Positioning Sentence */}
              <div className="flex-1 px-3 pt-4 pb-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex min-w-0 items-baseline gap-2">
                    <h3 className="truncate text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                      {lib.name}
                    </h3>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                      v{lib.version}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                    {lib.itemCount} {vi ? "mục" : "items"} · 5 themes
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-[13px] leading-[1.55] text-muted-foreground">
                  {vi ? lib.taglineVi : lib.tagline}
                </p>
              </div>

              {/* Layer 3: Hairline Footer — 5 Inline Mono Themes + 2 Compact Actions */}
              <div className="mx-3 flex flex-col gap-3 border-t border-border/60 py-3">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[11px] leading-[1.5] text-muted-foreground">
                  {lib.themes.map((t, idx) => (
                    <React.Fragment key={t.id}>
                      {idx > 0 ? <span className="opacity-45" aria-hidden="true">·</span> : null}
                      <a
                        href={t.deepLinkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground hover:underline underline-offset-4"
                      >
                        {t.theme}
                      </a>
                    </React.Fragment>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <a
                    href={buildExploreHref({ lib: lib.slug })}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate(buildExploreHref({ lib: lib.slug }));
                    }}
                    className="inline-flex h-8 items-center text-xs font-medium text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                  >
                    {vi ? "Khám phá" : "Explore"}
                  </a>

                  <a
                    href={lib.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/70 active:scale-[0.97] motion-reduce:transition-none"
                  >
                    <span>Live</span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Cross-World Comparator — Single Plane with 7 Hairline Rows */}
      {activeComparison ? (
        <section aria-labelledby="compare-worlds-heading" className="mt-20">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                {vi ? "1 COMPONENT · 7 CÁCH CHẾ TÁC" : "1 COMPONENT · 7 CRAFTS"}
              </p>
              <h2
                id="compare-worlds-heading"
                className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground"
              >
                {vi ? "So sánh Chéo 7 Thế giới" : "Cross-World Component Comparator"}
              </h2>
              <p className="mt-1.5 max-w-[60ch] text-[13px] text-muted-foreground">
                {vi ? activeComparison.summaryVi : activeComparison.summary}
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {catalog.comparisons.length} {vi ? "khái niệm" : "concepts"} · {catalog.stats.libraryCount} / {catalog.stats.libraryCount} {vi ? "thư viện" : "libraries"}
            </span>
          </div>

          {/* Segmented Concept Strip */}
          <div
            className="tt-no-scrollbar mt-5 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap"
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
                  className={`inline-flex h-9 shrink-0 cursor-pointer items-center rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) active:scale-[0.94] motion-reduce:transition-none sm:h-8 ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  }`}
                >
                  {vi ? comp.labelVi : comp.label}
                </button>
              );
            })}
          </div>

          {/* 7 Hairline Rows on a Single Card Surface */}
          <div className="mt-4 overflow-hidden rounded-2xl border border-border/80 bg-card divide-y divide-border/60">
            {activeComparison.entries.map((entry) => (
              <div
                key={entry.id}
                className="grid gap-3 px-4 py-3.5 transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/25 sm:px-5 lg:grid-cols-12 lg:items-center lg:gap-4"
              >
                <div className="flex items-center justify-between gap-2 lg:col-span-2">
                  <span className="text-[13px] font-semibold tracking-[-0.01em] text-foreground">
                    {entry.libName}
                  </span>
                  <a
                    href={entry.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground lg:hidden"
                  >
                    <span>Docs</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="min-w-0 lg:col-span-5">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[13px] font-medium text-foreground">
                      {entry.title}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {entry.id}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {entry.description}
                  </p>
                </div>

                <div className="flex min-w-0 items-center gap-3 lg:col-span-5">
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-1.5 rounded-lg bg-muted/55 py-1 pr-1 pl-2.5">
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
                  <a
                    href={entry.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden shrink-0 items-center gap-0.5 text-xs font-medium text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground lg:inline-flex"
                  >
                    <span>Docs</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Dedicated Full-Width Section: 1 CLI & 1 MCP Server */}
      <section aria-labelledby="cli-mcp-heading" className="mt-20">
        <div className="grid gap-8 rounded-2xl border border-border/80 bg-card p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-medium text-muted-foreground">
              <span
                className="size-1.5 shrink-0 rounded-full bg-(--tt-signal)"
                aria-hidden="true"
              />
              <span>
                @trungtien-org/ui-cli v{catalog.version} · 8 MCP tools · 3 resources
              </span>
            </div>

            <h2
              id="cli-mcp-heading"
              className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground"
            >
              {vi
                ? "1 CLI & 1 MCP Server cho cả 7 thư viện"
                : "1 CLI & 1 MCP Server for All 7 Worlds"}
            </h2>

            <p className="mt-2.5 max-w-[52ch] text-[13px] leading-[1.6] text-muted-foreground">
              {vi
                ? `Cài đặt bất kỳ mục nào trong ${formattedItemCount} components qua một CLI duy nhất hoặc gắn một stdio MCP server không phụ thuộc cho Claude Desktop, Cursor, Windsurf và Antigravity.`
                : `Install any of the ${formattedItemCount} items from one unified CLI or wire a single zero-dependency stdio MCP server into Claude Desktop, Cursor, Windsurf, and Antigravity.`}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <a
                href="/mcp"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate("/mcp");
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-[opacity,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90 active:scale-[0.97] motion-reduce:transition-none sm:h-9"
              >
                <span>
                  {vi
                    ? `Cấu hình MCP & ${catalog.stats.skillCount} Skills`
                    : `MCP Setup & ${catalog.stats.skillCount} Skills`}
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>

              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-1 rounded-lg border border-border/80 bg-background px-3 font-mono text-xs font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 active:scale-[0.97] motion-reduce:transition-none sm:h-9"
              >
                <span>llms.txt</span>
                <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
              </a>

              <a
                href="/catalog.json"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-1 rounded-lg border border-border/80 bg-background px-3 font-mono text-xs font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 active:scale-[0.97] motion-reduce:transition-none sm:h-9"
              >
                <span>catalog.json</span>
                <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <div className="overflow-hidden rounded-xl bg-muted/55 p-4">
              <div className="flex items-center justify-between gap-2 pb-3">
                <div
                  className="inline-flex items-center gap-1 rounded-lg bg-background/80 p-0.5"
                  role="tablist"
                  aria-label={vi ? "Chọn định dạng lệnh" : "Select snippet format"}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={codeTab === "cli"}
                    onClick={() => setCodeTab("cli")}
                    className={`h-7 cursor-pointer rounded-md px-2.5 font-mono text-[11px] font-medium transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                      codeTab === "cli"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    CLI
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={codeTab === "mcp"}
                    onClick={() => setCodeTab("mcp")}
                    className={`h-7 cursor-pointer rounded-md px-2.5 font-mono text-[11px] font-medium transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                      codeTab === "mcp"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    MCP JSON
                  </button>
                </div>

                <CopyButton
                  text={activeSnippet}
                  size="xs"
                  label={vi ? "Sao chép" : "Copy"}
                  copiedLabel={vi ? "Đã chép" : "Copied"}
                  ariaLabel={
                    codeTab === "cli"
                      ? vi
                        ? "Sao chép lệnh CLI"
                        : "Copy CLI snippet"
                      : vi
                        ? "Sao chép cấu hình MCP JSON"
                        : "Copy MCP JSON config"
                  }
                />
              </div>

              <pre className="overflow-x-auto border-t border-border/60 pt-3 font-mono text-xs leading-relaxed text-foreground">
                <code>{activeSnippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
