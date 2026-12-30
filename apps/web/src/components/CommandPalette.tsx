import * as React from "react";
import { searchItems } from "../lib/search";
import { ArrowUpRight, Layers, Palette, Search, Terminal, X } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { buildExploreHref } from "../lib/router";
import { formatNumber } from "../lib/i18n";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  catalog: CatalogData;
  locale: Locale;
  onNavigate: (to: string) => void;
}

interface PaletteResult {
  id: string;
  kind: "page" | "library" | "theme" | "item";
  title: string;
  subtitle: string;
  href: string;
  external?: boolean;
  badge: string;
}

export function CommandPalette({ open, onClose, catalog, locale, onNavigate }: CommandPaletteProps) {
  const [rendered, setRendered] = React.useState(open);
  const [entered, setEntered] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const vi = locale === "vi";

  React.useEffect(() => {
    if (open) {
      const previous = document.activeElement;
      setRendered(true);
      setQuery("");
      setSelectedIndex(0);
      const raf = window.requestAnimationFrame(() => {
        setEntered(true);
        inputRef.current?.focus();
      });
      return () => {
        window.cancelAnimationFrame(raf);
        if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      };
    }
    setEntered(false);
    const timer = window.setTimeout(() => {
      setRendered(false);
    }, 125);
    return () => window.clearTimeout(timer);
  }, [open]);

  const results = React.useMemo<PaletteResult[]>(() => {
    const q = query.trim().toLowerCase();
    const out: PaletteResult[] = [];

    const itemsLabel = formatNumber(catalog.stats.itemCount, locale);
    const themesLabel = formatNumber(catalog.stats.themeCount, locale);
    const libsLabel = formatNumber(catalog.stats.libraryCount, locale);
    const skillsLabel = formatNumber(catalog.stats.skillCount, locale);

    const pages: PaletteResult[] = [
      {
        id: "page-explore",
        kind: "page",
        title: vi ? `Khám phá ${itemsLabel} mục registry` : `Explore ${itemsLabel} registry items`,
        subtitle: "/explore",
        href: "/explore",
        badge: vi ? "Trang" : "Page",
      },
      {
        id: "page-themes",
        kind: "page",
        title: vi
          ? `${themesLabel} chủ đề chất liệu & bảng màu`
          : `${themesLabel} Material & Color Themes`,
        subtitle: "/themes",
        href: "/themes",
        badge: vi ? "Trang" : "Page",
      },
      {
        id: "page-compare",
        kind: "page",
        title: vi ? `So sánh ${libsLabel} hệ thiết kế UI` : `Compare ${libsLabel} UI Design Systems`,
        subtitle: "/compare",
        href: "/compare",
        badge: vi ? "Trang" : "Page",
      },
      {
        id: "page-mcp",
        kind: "page",
        title: vi
          ? `1 CLI, 1 MCP Server & ${skillsLabel} AI Skills`
          : `1 CLI, 1 MCP Server & ${skillsLabel} AI Skills`,
        subtitle: "/mcp",
        href: "/mcp",
        badge: vi ? "Trang" : "Page",
      },
    ];

    if (!q) {
      out.push(...pages);
      for (const lib of catalog.libraries) {
        out.push({
          id: `lib-${lib.slug}`,
          kind: "library",
          title: `${lib.name} (v${lib.version})`,
          subtitle: lib.slug,
          href: lib.liveUrl,
          external: true,
          badge: `${lib.itemCount}`,
        });
      }
      return out;
    }

    for (const p of pages) {
      if (p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)) {
        out.push(p);
      }
    }

    for (const lib of catalog.libraries) {
      const hay =
        `${lib.slug} ${lib.name} ${lib.tagline} ${lib.taglineVi} ${lib.badge} ${lib.badgeVi}`.toLowerCase();
      if (hay.includes(q)) {
        out.push({
          id: `lib-${lib.slug}`,
          kind: "library",
          title: lib.name,
          subtitle: lib.slug,
          href: buildExploreHref({ lib: lib.slug }),
          badge: `${lib.itemCount}`,
        });
      }
    }

    let themeHits = 0;
    for (const t of catalog.themes) {
      if (themeHits >= 6) break;
      const hay = `${t.id} ${t.name} ${t.era} ${t.libName} ${t.traits} ${t.traitsVi}`.toLowerCase();
      if (hay.includes(q)) {
        out.push({
          id: `theme-${t.id}`,
          kind: "theme",
          title: `${t.name} · ${t.libName}`,
          subtitle: t.era,
          href: t.deepLinkUrl,
          external: true,
          badge: t.theme,
        });
        themeHits++;
      }
    }

    for (const item of searchItems(catalog.items, q).slice(0, 16)) {
      out.push({
        id: `item-${item.id}`,
        kind: "item",
        title: item.title,
        subtitle: item.id,
        href: item.docsUrl,
        external: true,
        badge: item.lib,
      });
    }

    return out;
  }, [catalog, locale, query, vi]);

  React.useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const activate = React.useCallback(
    (item: PaletteResult) => {
      onClose();
      if (item.external) {
        window.open(item.href, "_blank", "noopener,noreferrer");
      } else {
        onNavigate(item.href);
      }
    },
    [onClose, onNavigate],
  );

  React.useEffect(() => {
    if (!open) return undefined;
    document.getElementById(`hit-${selectedIndex}`)?.scrollIntoView({ block: "nearest" });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        const panel = inputRef.current?.closest(".tt-palette-panel");
        const stops = panel?.querySelectorAll<HTMLElement>('input, button:not([tabindex="-1"])');
        if (stops?.length) {
          const first = stops[0];
          const last = stops[stops.length - 1];
          if (document.activeElement === (e.shiftKey ? first : last)) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
          }
        }
        return;
      }
      if (e.target !== inputRef.current && e.key !== "Escape") return;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === "Enter" && results[selectedIndex]) {
        e.preventDefault();
        activate(results[selectedIndex]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, results, selectedIndex, activate]);

  if (!rendered) return null;

  const state = entered ? "open" : "closed";

  return (
    <div
      data-state={state}
      className="tt-palette-backdrop fixed inset-0 z-50 flex items-start justify-center bg-foreground/25 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label={vi ? "Bảng lệnh tìm kiếm toàn cục" : "Global command palette"}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={vi ? "Đóng bảng lệnh" : "Close command palette"}
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-transparent"
      />
      <div
        data-state={state}
        className="tt-palette-panel relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-border/80 px-4 py-3">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={vi ? "Tìm trên Motifa (Button, hộp thoại, chủ đề)…" : "Search Motifa (Button, dialog, theme)…"}
            role="combobox"
            aria-expanded={open}
            aria-controls="palette-results"
            aria-activedescendant={results.length ? `hit-${selectedIndex}` : undefined}
            aria-label={vi ? "Từ khóa tìm kiếm toàn cục" : "Global search query"}
            className="h-9 w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none sm:h-8 sm:text-[14px]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={vi ? "Đóng" : "Close"}
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div
          id="palette-results"
          className="max-h-[min(24rem,45dvh)] overflow-y-auto p-2"
          role="listbox"
        >
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center" role="status">
              <p className="text-[13px] font-medium text-foreground">
                {vi ? "Không tìm thấy kết quả phù hợp." : "No matching results found."}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {vi
                  ? "Thử từ khóa khác như kanban, optical, woodblock, decree, hoặc mở trang Khám phá."
                  : "Try another keyword like kanban, optical, woodblock, decree, or open Explore."}
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  id={`hit-${idx}`}
                  tabIndex={-1}
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => activate(item)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                    active ? "bg-muted text-foreground" : "text-foreground hover:bg-muted/50"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.kind === "theme" ? (
                      <Palette className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    ) : item.kind === "page" ? (
                      <Terminal className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    ) : (
                      <Layers className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-foreground">
                        {item.title}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">{item.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {item.badge}
                    </span>
                    {item.external ? (
                      <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    ) : null}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/80 bg-muted/35 px-4 py-2 text-[11px] text-muted-foreground">
          <span className="truncate font-mono">
            {vi ? "↑↓ chọn · Enter mở · Esc đóng" : "↑↓ navigate · Enter open · Esc close"}
          </span>
          {query.trim() ? (
            <button
              type="button"
              onClick={() => {
                const target = buildExploreHref({ q: query.trim() });
                onClose();
                onNavigate(target);
              }}
              className="shrink-0 cursor-pointer font-medium text-foreground underline-offset-4 hover:underline"
            >
              {vi ? `Tìm tất cả "${query.trim()}" →` : `Search all "${query.trim()}" →`}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
