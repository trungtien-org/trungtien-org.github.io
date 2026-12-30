import type { CatalogData, Locale } from "../types/catalog";
import { MotifaMark } from "./MotifaMark";

interface FooterProps {
  catalog: CatalogData;
  locale: Locale;
  onNavigate: (to: string) => void;
}

export function Footer({ catalog, locale, onNavigate }: FooterProps) {
  const vi = locale === "vi";

  return (
    <footer className="mt-16 border-t border-border bg-card/50">
      <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="inline-flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-foreground">
              <MotifaMark className="size-5" />
              <span>Motifa</span>
              <span className="font-mono text-[11px] font-normal text-muted-foreground">
                · trungtien-org
              </span>
            </div>
            <p className="mt-2.5 max-w-[44ch] text-[13px] leading-relaxed text-muted-foreground">
              {vi
                ? "Bàn chọn thiết kế cho 7 thư viện UI React 19 & Tailwind CSS v4 độc lập, kết nối chung một meta-registry shadcn, CLI trungtien-ui và máy chủ MCP."
                : "A design selection table for 7 independent React 19 & Tailwind CSS v4 UI libraries connected through one shadcn meta-registry, the trungtien-ui CLI, and one MCP server."}
            </p>
            <p className="mt-4 font-mono text-[11px] tabular-nums text-muted-foreground">
              MIT · @trungtien-org/ui-cli v{catalog.version} · Catalog v{catalog.version}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-muted-foreground">
              {vi ? "7 hệ thiết kế" : "7 design systems"}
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
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-muted-foreground">
              {vi ? "Tài nguyên lập trình & AI" : "Developer & AI endpoints"}
            </p>
            <ul className="mt-3 space-y-2 text-[13px]">
              {["/llms.txt", "/llms-full.txt", "/catalog.json", "/r/registry.json"].map((ep) => (
                <li key={ep}>
                  <a
                    href={ep}
                    className="font-mono text-xs text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                  >
                    {ep}
                  </a>
                </li>
              ))}
              <li className="pt-1">
                <a
                  href="/mcp"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onNavigate("/mcp");
                  }}
                  className="font-medium text-foreground transition-[opacity] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:opacity-75"
                >
                  {vi ? "Hướng dẫn CLI & MCP →" : "CLI & MCP setup →"}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
