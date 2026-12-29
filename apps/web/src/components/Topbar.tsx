import * as React from "react";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import type { ColorMode, Locale, RoutePage } from "../types/catalog";

interface TopbarProps {
  activePage: RoutePage;
  locale: Locale;
  mode: ColorMode;
  onNavigate: (to: string) => void;
  onToggleMode: () => void;
  onToggleLocale: () => void;
  onOpenPalette: () => void;
}

const NAV_ITEMS: Array<{ id: RoutePage; href: string; vi: string; en: string }> = [
  { id: "home", href: "/", vi: "Tổng quan", en: "Overview" },
  { id: "explore", href: "/explore", vi: "Khám phá 737", en: "Explore 737" },
  { id: "themes", href: "/themes", vi: "35 Themes", en: "35 Themes" },
  { id: "compare", href: "/compare", vi: "So sánh", en: "Compare" },
  { id: "mcp", href: "/mcp", vi: "CLI & MCP", en: "CLI & MCP" },
];

export function Topbar({
  activePage,
  locale,
  mode,
  onNavigate,
  onToggleMode,
  onToggleLocale,
  onOpenPalette,
}: TopbarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const vi = locale === "vi";

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-5">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, "/")}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg text-sm font-semibold tracking-tight text-foreground"
          >
            <span
              className="grid size-6 shrink-0 grid-cols-2 gap-0.5 rounded-md border border-border bg-card p-1"
              aria-hidden="true"
            >
              <span className="rounded-[2px] bg-foreground" />
              <span className="rounded-[2px] bg-muted-foreground/50" />
              <span className="rounded-[2px] bg-muted-foreground/50" />
              <span className="rounded-[2px] bg-primary" />
            </span>
            <span className="whitespace-nowrap">trungtien-ui</span>
          </a>

          <nav
            aria-label={vi ? "Điều hướng chính" : "Primary navigation"}
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex h-8 items-center rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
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

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label={vi ? "Tìm nhanh toàn bộ 737 components (Cmd+K)" : "Quick search 737 components (Cmd+K)"}
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted hover:text-foreground"
          >
            <Search className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden whitespace-nowrap sm:inline">
              {vi ? "Tìm nhanh…" : "Search…"}
            </span>
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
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
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted hover:text-foreground"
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
            aria-label={vi ? "Switch language to English" : "Chuyển ngôn ngữ sang Tiếng Việt"}
            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card px-2.5 font-mono text-xs font-medium text-foreground transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted"
          >
            {vi ? "VI" : "EN"}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? (vi ? "Đóng menu" : "Close menu") : vi ? "Mở menu" : "Open menu"}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted md:hidden"
          >
            {mobileOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav-panel"
          className="border-t border-border bg-card px-4 py-3 md:hidden"
        >
          <nav
            aria-label={vi ? "Điều hướng di động" : "Mobile navigation"}
            className="flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex h-9 items-center rounded-lg px-3 text-[13px] font-medium transition-[background-color,color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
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
      ) : null}
    </header>
  );
}
