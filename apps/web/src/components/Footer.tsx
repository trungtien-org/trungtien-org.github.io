import type { CatalogData, Locale } from "../types/catalog";

interface FooterProps {
  catalog: CatalogData;
  locale: Locale;
  onNavigate: (to: string) => void;
}

export function Footer({ catalog, locale, onNavigate }: FooterProps) {
  const vi = locale === "vi";

  return (
    <footer className="mt-20 border-t border-border/70 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-[14px] font-semibold tracking-[-0.015em] text-foreground">
              trungtien-org
            </p>
            <p className="mt-2 max-w-[44ch] text-[13px] leading-relaxed text-muted-foreground">
              {vi
                ? "7 thư viện UI độc lập chuẩn React 19 & Tailwind CSS v4, hợp nhất qua 1 cổng khám phá, 1 meta-registry shadcn, 1 CLI và 1 stdio MCP Server."
                : "7 independent React 19 & Tailwind CSS v4 UI libraries unified through one discovery portal, one shadcn meta-registry, one CLI, and one stdio MCP Server."}
            </p>
            <p className="mt-4 font-mono text-[11px] tabular-nums text-muted-foreground">
              MIT License · Portal v{catalog.version} · Catalog v{catalog.version}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              {vi ? "7 Thế giới Thư viện" : "7 Library Worlds"}
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
              {catalog.libraries.map((lib) => (
                <li key={lib.slug}>
                  <a
                    href={lib.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-baseline gap-1.5 text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                  >
                    <span>{lib.name}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-70">
                      {lib.itemCount}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              {vi ? "Chỉ mục Máy & AI" : "Machine & AI Endpoints"}
            </p>
            <ul className="mt-3 space-y-2 text-[13px]">
              <li>
                <a
                  href="/llms.txt"
                  className="font-mono text-xs text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                >
                  /llms.txt
                </a>
              </li>
              <li>
                <a
                  href="/llms-full.txt"
                  className="font-mono text-xs text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                >
                  /llms-full.txt
                </a>
              </li>
              <li>
                <a
                  href="/catalog.json"
                  className="font-mono text-xs text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                >
                  /catalog.json
                </a>
              </li>
              <li>
                <a
                  href="/r/registry.json"
                  className="font-mono text-xs text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                >
                  /r/registry.json
                </a>
              </li>
              <li>
                <a
                  href="/mcp"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate("/mcp");
                  }}
                  className="text-foreground transition-[opacity] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-75"
                >
                  {vi ? "Hướng dẫn CLI & MCP →" : "CLI & MCP Setup →"}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
