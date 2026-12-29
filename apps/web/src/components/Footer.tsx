import type { CatalogData, Locale } from "../types/catalog";

interface FooterProps {
  catalog: CatalogData;
  locale: Locale;
  onNavigate: (to: string) => void;
}

export function Footer({ catalog, locale, onNavigate }: FooterProps) {
  const vi = locale === "vi";

  return (
    <footer className="mt-16 border-t border-border bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold tracking-tight text-foreground">
              trungtien-org UI Ecosystem
            </p>
            <p className="mt-2 max-w-[46ch] text-xs text-muted-foreground">
              {vi
                ? "7 thư viện UI độc lập chuẩn React 19 & Tailwind CSS v4, hợp nhất qua 1 cổng khám phá, 1 meta-registry shadcn, 1 CLI và 1 stdio MCP Server."
                : "7 independent React 19 & Tailwind CSS v4 UI libraries unified through one discovery portal, one shadcn meta-registry, one CLI, and one stdio MCP Server."}
            </p>
            <p className="mt-3 font-mono text-[11px] text-muted-foreground">
              MIT License · v{catalog.version}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-foreground">
              {vi ? "7 Thế giới Thư viện" : "7 Library Worlds"}
            </p>
            <ul className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs">
              {catalog.libraries.map((lib) => (
                <li key={lib.slug}>
                  <a
                    href={lib.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                  >
                    {lib.name} <span className="font-mono text-[11px]">({lib.itemCount})</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-foreground">
              {vi ? "Chỉ mục Máy & AI" : "Machine & AI Endpoints"}
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs">
              <li>
                <a
                  href="/llms.txt"
                  className="font-mono text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                >
                  /llms.txt
                </a>
              </li>
              <li>
                <a
                  href="/llms-full.txt"
                  className="font-mono text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                >
                  /llms-full.txt
                </a>
              </li>
              <li>
                <a
                  href="/catalog.json"
                  className="font-mono text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                >
                  /catalog.json
                </a>
              </li>
              <li>
                <a
                  href="/r/registry.json"
                  className="font-mono text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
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
                  className="text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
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
