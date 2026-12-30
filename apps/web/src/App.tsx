import * as React from "react";
import catalogRaw from "./generated-catalog";
import type { CatalogData, ColorMode, Locale } from "./types/catalog";
import { matchRoute } from "./lib/router";
import { formatNumber, getPageTitle } from "./lib/i18n";
import { Topbar } from "./components/Topbar";
import { Footer } from "./components/Footer";
import { CommandPalette } from "./components/CommandPalette";
import { HomePage } from "./pages/HomePage";
import { ExplorePage } from "./pages/ExplorePage";
import { ThemesPage } from "./pages/ThemesPage";
import { ComparePage } from "./pages/ComparePage";
import { McpPage } from "./pages/McpPage";

const catalog: CatalogData = catalogRaw;

function getInitialMode(): ColorMode {
  if (typeof window === "undefined") return "light";
  try {
    const stored = localStorage.getItem("tt-hub-mode");
    if (stored === "dark" || stored === "light") return stored;
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  } catch {
    // ignore storage errors
  }
  return "light";
}

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "vi";
  try {
    const sp = new URLSearchParams(window.location.search);
    const qLang = sp.get("lang");
    if (qLang === "en" || qLang === "vi") return qLang;
    const stored = localStorage.getItem("tt-hub-lang");
    if (stored === "en" || stored === "vi") return stored;
  } catch {
    // ignore
  }
  return "vi";
}

export function App() {
  const [locationState, setLocationState] = React.useState(() => ({
    pathname: typeof window !== "undefined" ? window.location.pathname : "/",
    search: typeof window !== "undefined" ? window.location.search : "",
  }));
  const [mode, setMode] = React.useState<ColorMode>(getInitialMode);
  const [locale, setLocale] = React.useState<Locale>(getInitialLocale);
  const [paletteOpen, setPaletteOpen] = React.useState(false);

  const route = React.useMemo(
    () => matchRoute(locationState.pathname, locationState.search),
    [locationState.pathname, locationState.search],
  );

  // Sync dark class & color-scheme without transition storm
  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.add("tt-theme-switching");
    if (mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    const raf = window.requestAnimationFrame(() => {
      root.classList.remove("tt-theme-switching");
    });
    try {
      localStorage.setItem("tt-hub-mode", mode);
    } catch {
      // ignore
    }
    return () => window.cancelAnimationFrame(raf);
  }, [mode]);

  // Sync <html lang> and document title dynamically
  React.useEffect(() => {
    document.documentElement.lang = locale;
    document.title = getPageTitle(route.page, locale, catalog.stats);
    const canonical = `https://trungtien-org.github.io${route.pathname}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    try {
      localStorage.setItem("tt-hub-lang", locale);
    } catch {
      // ignore
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', locale);
      history.replaceState(null, '', url);
    }
  }, [locale, route.page, route.pathname]);

  // Popstate listener
  React.useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigate = React.useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    window.history.pushState(null, "", url.pathname + url.search);
    setLocationState({ pathname: url.pathname, search: url.search });
    window.scrollTo({ top: 0 });
  }, []);

  const vi = locale === "vi";

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-primary-foreground"
      >
        {vi ? "Bỏ qua tới nội dung chính" : "Skip to main content"}
      </a>

      <Topbar
        activePage={route.page}
        locale={locale}
        mode={mode}
        itemCount={catalog.stats.itemCount}
        themeCount={catalog.stats.themeCount}
        onNavigate={navigate}
        onToggleMode={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
        onToggleLocale={() => setLocale((l) => (l === "vi" ? "en" : "vi"))}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main id="main-content" className="flex-1">
        {route.page === "home" ? (
          <HomePage catalog={catalog} locale={locale} />
        ) : route.page === "explore" ? (
          <ExplorePage
            catalog={catalog}
            locale={locale}
            search={route.search}
            onFilter={(to, replace) => {
              if (replace) {
                history.replaceState(null, '', to);
                setLocationState({ pathname: location.pathname, search: location.search });
              } else navigate(to);
            }}
          />
        ) : route.page === "themes" ? (
          <ThemesPage key={route.search} catalog={catalog} locale={locale} />
        ) : route.page === "compare" ? (
          <ComparePage catalog={catalog} locale={locale} onNavigate={navigate} />
        ) : route.page === "mcp" ? (
          <McpPage catalog={catalog} locale={locale} />
        ) : (
          <div className="mx-auto max-w-xl px-4 py-24 text-center">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              404
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-foreground">
              {vi ? "Không tìm thấy trang này" : "Page not found"}
            </h1>
            <p className="mt-2 text-[13px] text-muted-foreground">
              {vi
                ? `Đường dẫn "${route.pathname}" không tồn tại trên cổng trungtien-ui.`
                : `The path "${route.pathname}" does not exist on the trungtien-ui portal.`}
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex h-11 cursor-pointer items-center rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-[opacity,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-90 active:scale-[0.97] sm:h-9"
              >
                {vi ? "Về trang chủ" : "Back to overview"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/explore")}
                className="inline-flex h-11 cursor-pointer items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/60 active:scale-[0.97] sm:h-9"
              >
                {vi
                  ? `Khám phá ${formatNumber(catalog.stats.itemCount, locale)}`
                  : `Explore ${formatNumber(catalog.stats.itemCount, locale)}`}
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer catalog={catalog} locale={locale} onNavigate={navigate} />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        catalog={catalog}
        locale={locale}
        onNavigate={navigate}
      />
    </div>
  );
}
