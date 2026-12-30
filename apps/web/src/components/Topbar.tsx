import * as React from "react";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import type { ColorMode, Locale, RoutePage } from "../types/catalog";
import { formatNumber } from "../lib/i18n";

interface TopbarProps {
  activePage: RoutePage;
  locale: Locale;
  mode: ColorMode;
  itemCount: number;
  themeCount: number;
  onNavigate: (to: string) => void;
  onToggleMode: () => void;
  onToggleLocale: () => void;
  onOpenPalette: () => void;
}

export function Topbar({
  activePage,
  locale,
  mode,
  itemCount,
  themeCount,
  onNavigate,
  onToggleMode,
  onToggleLocale,
  onOpenPalette,
}: TopbarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const navTrackRef = React.useRef<HTMLDivElement | null>(null);
  const indicatorRef = React.useRef<HTMLSpanElement | null>(null);
  const itemRefs = React.useRef<Record<string, HTMLAnchorElement | null>>({});
  const hasPaintedRef = React.useRef(false);
  const vi = locale === "vi";
  const formattedItems = formatNumber(itemCount, locale);
  const formattedThemes = formatNumber(themeCount, locale);

  const navItems = React.useMemo<Array<{ id: RoutePage; href: string; vi: string; en: string }>>(
    () => [
      { id: "home", href: "/", vi: "Tổng quan", en: "Overview" },
      { id: "explore", href: "/explore", vi: `Khám phá ${formattedItems}`, en: `Explore ${formattedItems}` },
      { id: "themes", href: "/themes", vi: `${formattedThemes} Themes`, en: `${formattedThemes} Themes` },
      { id: "compare", href: "/compare", vi: "So sánh", en: "Compare" },
      { id: "mcp", href: "/mcp", vi: "CLI & MCP", en: "CLI & MCP" },
    ],
    [formattedItems, formattedThemes],
  );

  const syncIndicator = React.useCallback((animate: boolean) => {
    const indicator = indicatorRef.current;
    const activeEl = itemRefs.current[activePage];
    if (!indicator || !activeEl) {
      if (indicator) indicator.style.opacity = "0";
      return;
    }
    const left = Math.round(activeEl.offsetLeft);
    const width = Math.round(activeEl.offsetWidth);
    indicator.style.transition = animate
      ? "transform var(--kn-dur-glide) var(--kn-ease-glide), width var(--kn-dur-glide) var(--kn-ease-glide), opacity var(--kn-dur-fast) var(--kn-ease-out)"
      : "none";
    indicator.style.opacity = "1";
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translateX(${left}px)`;
  }, [activePage]);

  React.useLayoutEffect(() => {
    syncIndicator(hasPaintedRef.current);
    hasPaintedRef.current = true;
  }, [syncIndicator, locale]);

  React.useEffect(() => {
    const track = navTrackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => {
      syncIndicator(false);
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [syncIndicator]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-6">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, "/")}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg text-[14px] font-semibold tracking-[-0.02em] text-foreground"
          >
            <span
              className="grid size-6 shrink-0 grid-cols-2 gap-0.5 rounded-md border border-border bg-card p-1"
              aria-hidden="true"
            >
              <span className="rounded-[2px] bg-foreground" />
              <span className="rounded-[2px] bg-muted-foreground/35" />
              <span className="rounded-[2px] bg-muted-foreground/35" />
              <span className="rounded-[2px] bg-foreground/75" />
            </span>
            <span className="whitespace-nowrap">trungtien-ui</span>
          </a>

          <nav
            aria-label={vi ? "Điều hướng chính" : "Primary navigation"}
            className="hidden md:block"
          >
            <div
              ref={navTrackRef}
              className="relative flex items-center gap-1"
            >
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-8 rounded-lg bg-muted opacity-0"
              />
              {navItems.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <a
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[item.id] = el;
                    }}
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative z-10 inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium whitespace-nowrap transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {vi ? item.vi : item.en}
                  </a>
                );
              })}
            </div>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label={
              vi
                ? `Tìm nhanh toàn bộ ${formattedItems} components (Cmd+K)`
                : `Quick search ${formattedItems} components (Cmd+K)`
            }
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-border/80 bg-card px-2.5 text-xs font-medium text-muted-foreground transition-[background-color,color,border-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 hover:text-foreground active:scale-[0.97] motion-reduce:transition-none sm:h-8 sm:gap-2"
          >
            <Search className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden whitespace-nowrap sm:inline">
              {vi ? "Tìm nhanh…" : "Search…"}
            </span>
            <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleMode}
            aria-label={
              mode === "dark"
                ? vi
                  ? "Chuyển sang giao diện Sáng"
                  : "Switch to Light mode"
                : vi
                  ? "Chuyển sang giao diện Tối"
                  : "Switch to Dark mode"
            }
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-border/80 bg-card text-muted-foreground transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 hover:text-foreground active:scale-[0.97] motion-reduce:transition-none sm:size-8"
          >
            {mode === "dark" ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLocale}
            aria-label={
              vi ? "Switch language to English" : "Chuyển ngôn ngữ sang Tiếng Việt"
            }
            className="inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-border/80 bg-card px-2.5 font-mono text-xs font-medium text-foreground transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 active:scale-[0.97] motion-reduce:transition-none sm:h-8 sm:min-w-0"
          >
            {vi ? "VI" : "EN"}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={
              mobileOpen
                ? vi
                  ? "Đóng menu"
                  : "Close menu"
                : vi
                  ? "Mở menu"
                  : "Open menu"
            }
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-border/80 bg-card text-foreground transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 active:scale-[0.97] motion-reduce:transition-none md:hidden"
          >
            {mobileOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav-panel"
        className="tt-fold md:hidden"
        data-open={mobileOpen ? "true" : "false"}
      >
        <div className="border-t border-border/70 bg-card">
          <nav
            aria-label={vi ? "Điều hướng di động" : "Mobile navigation"}
            className="flex flex-col gap-1 px-4 py-3"
          >
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-11 items-center rounded-lg px-3 text-[14px] font-medium transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                    isActive
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  {vi ? item.vi : item.en}
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
