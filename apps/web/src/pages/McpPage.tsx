import * as React from "react";
import { ArrowUpRight, Search } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { formatNumber } from "../lib/i18n";
import { CopyButton } from "../components/CopyButton";

interface McpPageProps {
  catalog: CatalogData;
  locale: Locale;
}

const MCP_JSON_CONFIG = `{
  "mcpServers": {
    "trungtien-ui": {
      "command": "node",
      "args": ["/absolute/path/to/packages/cli/dist/index.js", "mcp"]
    }
  }
}`;

function buildCliSnippet(vi: boolean, stats: CatalogData["stats"], locale: Locale): string {
  const items = formatNumber(stats.itemCount, locale);
  if (vi) {
    return `# Liệt kê ${stats.libraryCount} thư viện và số lượng thật
trungtien-ui libs

# Tìm kiếm trên toàn bộ ${items} mục registry
trungtien-ui search kanban

# Liệt kê ${stats.themeCount} themes hoặc ${stats.skillCount} AI skills
trungtien-ui themes --lib prism-ui
trungtien-ui skill list --lib gov-ui

# Cài bất kỳ component nào qua canonical HTTPS registry
trungtien-ui add prism-ui/optical-card`;
  }
  return `# List all ${stats.libraryCount} libraries with live counts
trungtien-ui libs

# Search across all ${items} registry items
trungtien-ui search kanban

# Browse ${stats.themeCount} themes or ${stats.skillCount} AI skills
trungtien-ui themes --lib prism-ui
trungtien-ui skill list --lib gov-ui

# Install any component via canonical HTTPS registry
trungtien-ui add prism-ui/optical-card`;
}

function buildMcpTools(stats: CatalogData["stats"], locale: Locale) {
  const items = formatNumber(stats.itemCount, locale);
  return [
    {
      name: "list_libraries",
      descVi: `Trả đủ ${stats.libraryCount} thư viện, phiên bản, 5 chủ đề và URL live/registry.`,
      descEn: `Returns all ${stats.libraryCount} libraries, versions, themes and live/registry URLs.`,
    },
    {
      name: "list_components",
      descVi: `Liệt kê đủ ${items} mục, hỗ trợ lọc theo thư viện và nhóm.`,
      descEn: `Lists all ${items} items with optional library and type filters.`,
    },
    {
      name: "search_components",
      descVi: `Tìm kiếm toàn văn trên ${items} mục registry theo từ khóa VI/EN.`,
      descEn: `Full-text search across all ${items} registry items.`,
    },
    {
      name: "get_component",
      descVi: "Xem metadata, dependencies, docsUrl và lệnh cài của 1 mục.",
      descEn: "Returns full metadata, dependencies, docsUrl and install command.",
    },
    {
      name: "compare_across_libraries",
      descVi: `So sánh ${stats.comparisonCount} nhóm component qua ${stats.libraryCount} thư viện.`,
      descEn: `Compares ${stats.comparisonCount} curated component concepts across all ${stats.libraryCount} libraries.`,
    },
    {
      name: "list_themes",
      descVi: `Trả đủ ${stats.themeCount} chủ đề × Sáng/Tối kèm link mở trực tiếp.`,
      descEn: `Returns all ${stats.themeCount} themes × Light/Dark with live deep links.`,
    },
    {
      name: "list_skills",
      descVi: `Trả đủ ${stats.skillCount} modular AI skills theo thư viện.`,
      descEn: `Returns all ${stats.skillCount} modular AI skills filterable by library.`,
    },
    {
      name: "get_install_command",
      descVi: "Sinh lệnh npx shadcn@latest add chuẩn HTTPS cho bất kỳ <lib>/<slug>.",
      descEn: "Generates the canonical npx shadcn@latest add command for any <lib>/<slug>.",
    },
  ];
}

export function McpPage({ catalog, locale }: McpPageProps) {
  const [skillQuery, setSkillQuery] = React.useState("");
  const [skillLib, setSkillLib] = React.useState("all");
  const vi = locale === "vi";
  const formattedItemCount = formatNumber(catalog.stats.itemCount, locale);
  const cliSnippet = React.useMemo(
    () => buildCliSnippet(vi, catalog.stats, locale),
    [vi, catalog.stats, locale],
  );
  const mcpTools = React.useMemo(
    () => buildMcpTools(catalog.stats, locale),
    [catalog.stats, locale],
  );

  const filteredSkills = React.useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return catalog.skills.filter((s) => {
      if (skillLib !== "all" && s.lib !== skillLib) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.titleVi.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.summaryVi.toLowerCase().includes(q)
      );
    });
  }, [catalog.skills, skillLib, skillQuery]);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      <div className="border-b border-border pb-5">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-(--tt-signal)" aria-hidden="true" />
          <span>@trungtien-org/ui-cli v{catalog.version}</span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[28px]">
          {vi
            ? `CLI, máy chủ MCP và ${catalog.stats.skillCount} kỹ năng AI`
            : `CLI, MCP server and ${catalog.stats.skillCount} AI skills`}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {vi
            ? `Gắn duy nhất một stdio MCP server cho Claude Desktop, Cursor, Windsurf hay Antigravity để tra cứu, so sánh và cài đặt đủ ${formattedItemCount} mục registry & ${catalog.stats.skillCount} skills.`
            : `Connect a single zero-dependency stdio MCP server for Claude Desktop, Cursor, Windsurf, or Antigravity to search, compare, and install all ${formattedItemCount} registry items and ${catalog.stats.skillCount} AI skills.`}
        </p>
        <p className="mt-2 max-w-3xl text-xs text-muted-foreground">
          {vi
            ? "Chạy npm ci và npm run build trong repo Hub, rồi thay đường dẫn tuyệt đối trong cấu hình. Khi chưa cài CLI, thay trungtien-ui bằng node packages/cli/dist/index.js."
            : "Run npm ci and npm run build in the Hub repo, then substitute the absolute path below. Without an installed CLI, replace trungtien-ui with node packages/cli/dist/index.js."}
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                {vi ? "Cấu hình 1 MCP Server" : "Single MCP configuration"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Claude · Cursor · Windsurf · Antigravity (stdio JSON-RPC 2.0)
              </p>
            </div>
            <CopyButton
              text={MCP_JSON_CONFIG}
              variant="outline"
              label={vi ? "Sao chép" : "Copy"}
              copiedLabel={vi ? "Đã chép" : "Copied"}
              ariaLabel={vi ? "Sao chép cấu hình JSON MCP" : "Copy MCP JSON config"}
            />
          </div>

          <pre className="mt-4 overflow-x-auto rounded-xl border border-border/70 bg-(--surface-sunk) p-4 font-mono text-xs leading-relaxed text-foreground">
            <code>{MCP_JSON_CONFIG}</code>
          </pre>

          <div className="mt-auto pt-5">
            <div className="border-t border-border/70 pt-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                {vi ? "3 MCP Resources tích hợp sẵn" : "3 built-in MCP resources"}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-foreground">
                {["trungtien://llms.txt", "trungtien://catalog.json", "trungtien://registry.json"].map(
                  (uri) => (
                    <span key={uri}>{uri}</span>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                {vi ? "Lệnh CLI hợp nhất (trungtien-ui)" : "Unified CLI commands (trungtien-ui)"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {vi
                  ? "Đóng gói sẵn dữ liệu offline + fallback trực tuyến"
                  : "Ships bundled offline catalog + automatic live fallback"}
              </p>
            </div>
            <CopyButton
              text={cliSnippet}
              variant="outline"
              label={vi ? "Sao chép" : "Copy"}
              copiedLabel={vi ? "Đã chép" : "Copied"}
              ariaLabel={vi ? "Sao chép các lệnh CLI" : "Copy CLI commands"}
            />
          </div>

          <pre className="mt-4 overflow-x-auto rounded-xl border border-border/70 bg-(--surface-sunk) p-4 font-mono text-xs leading-relaxed text-foreground">
            <code>{cliSnippet}</code>
          </pre>

          <div className="mt-auto pt-5">
            <div className="border-t border-border/70 pt-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                {vi ? "Điểm cuối AI & Registry công khai" : "Public machine-readable endpoints"}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                {[
                  { label: "/llms.txt", href: "/llms.txt" },
                  { label: "/llms-full.txt", href: "/llms-full.txt" },
                  { label: "/catalog.json", href: "/catalog.json" },
                  { label: "/r/registry.json", href: "/r/registry.json" },
                ].map((ep) => (
                  <a
                    key={ep.href}
                    href={ep.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 font-mono text-foreground hover:underline underline-offset-4"
                  >
                    <span>{ep.label}</span>
                    <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 8 MCP Tools — Clean Hairline Drafting Grid */}
      <section aria-labelledby="tools-heading" className="mt-10">
        <h2 id="tools-heading" className="text-base font-semibold tracking-[-0.015em] text-foreground">
          {vi ? "8 MCP Tools hợp nhất" : "8 unified MCP tools"}
        </h2>
        <div className="mt-3.5 grid overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2 lg:grid-cols-4">
          {mcpTools.map((tool, idx) => (
            <div
              key={tool.name}
              className={`p-4 ${idx > 0 ? "border-t border-border/70 sm:border-t-0" : ""} ${
                idx >= 2 ? "sm:border-t sm:border-border/70 lg:border-t-0" : ""
              } ${idx >= 4 ? "lg:border-t lg:border-border/70" : ""} ${
                idx % 2 === 1 ? "sm:border-l sm:border-border/70" : ""
              } ${idx % 4 !== 0 ? "lg:border-l lg:border-border/70" : "lg:border-l-0"}`}
            >
              <code className="font-mono text-xs font-semibold text-foreground">{tool.name}</code>
              <p className="mt-1.5 text-xs leading-[1.55] text-muted-foreground">
                {vi ? tool.descVi : tool.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 62 Modular AI Skills Directory */}
      <section aria-labelledby="skills-heading" className="mt-12">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 id="skills-heading" className="text-base font-semibold tracking-[-0.015em] text-foreground">
              {vi
                ? `Danh mục ${catalog.stats.skillCount} kỹ năng AI theo thư viện`
                : `${catalog.stats.skillCount} modular AI skills`}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {vi
                ? "Tra cứu hướng dẫn chế tác chuyên sâu cho từng thư viện và sao chép lệnh cài trực tiếp."
                : "Browse authoring skills across all 7 libraries with one-click install commands."}
            </p>
          </div>
          <div role="status" className="font-mono text-xs tabular-nums text-muted-foreground">
            {formatNumber(filteredSkills.length, locale)} / {catalog.stats.skillCount} skills
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-card p-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground sm:top-2.5 sm:left-3"
              aria-hidden="true"
            />
            <input
              type="search"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder={
                vi
                  ? `Tìm trong ${catalog.stats.skillCount} AI skills (vd: dither, risograph, decree, swiss)…`
                  : `Search ${catalog.stats.skillCount} AI skills (e.g. dither, risograph, decree, swiss)…`
              }
              aria-label={
                vi
                  ? `Tìm trong ${catalog.stats.skillCount} AI skills`
                  : `Search ${catalog.stats.skillCount} AI skills`
              }
              className="h-11 w-full rounded-lg border border-input bg-background pr-3 pl-10 text-base text-foreground placeholder:text-muted-foreground sm:h-9 sm:pl-9 sm:text-[13px]"
            />
          </div>

          <div
            className="mt-3 flex flex-wrap gap-1.5 border-t border-border/70 pt-3"
            role="group"
            aria-label={vi ? "Lọc skill theo thư viện" : "Filter skills by library"}
          >
            <button
              type="button"
              onClick={() => setSkillLib("all")}
              aria-pressed={skillLib === "all"}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-[background-color,color] duration-(--kn-dur-fast) sm:h-7 ${
                skillLib === "all"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              <span>{vi ? "Tất cả" : "All"}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-75">
                {catalog.stats.skillCount}
              </span>
            </button>
            {catalog.libraries.map((lib) => {
              const active = skillLib === lib.slug;
              return (
                <button
                  key={lib.slug}
                  type="button"
                  onClick={() => setSkillLib(lib.slug)}
                  aria-pressed={active}
                  className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-[background-color,color] duration-(--kn-dur-fast) sm:h-7 ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  }`}
                >
                  <span>{lib.slug}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-75">
                    {lib.skillCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredSkills.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              {vi ? "Không có kỹ năng AI nào khớp bộ lọc." : "No AI skills match your filter."}
            </p>
            <button
              type="button"
              onClick={() => {
                setSkillQuery("");
                setSkillLib("all");
              }}
              className="mt-3 inline-flex h-9 cursor-pointer items-center rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
            >
              {vi ? "Đặt lại bộ lọc" : "Reset filters"}
            </button>
          </div>
        ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSkills.map((sk) => (
            <article
              key={sk.id}
              className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-foreground">
                  {sk.lib}
                </span>
                <a
                  href={sk.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <span>SKILL.md</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>

              <h3 className="mt-2 text-[14px] font-semibold tracking-[-0.01em] text-foreground">
                {vi ? sk.titleVi : sk.title}
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{sk.name}</p>
              <p className="mt-2 line-clamp-2 text-xs leading-[1.55] text-muted-foreground">
                {vi ? sk.summaryVi : sk.summary}
              </p>

              <div className="mt-auto pt-4">
                <div className="flex min-w-0 items-center justify-between gap-1.5 rounded-lg border border-border/60 bg-(--surface-sunk) py-1 pr-1 pl-2.5">
                  <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground">
                    {sk.installCmd}
                  </code>
                  <CopyButton
                    text={sk.installCmd}
                    size="xs"
                    ariaLabel={
                      vi
                        ? `Sao chép lệnh cài skill ${sk.name}`
                        : `Copy install command for skill ${sk.name}`
                    }
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
        )}
      </section>
    </div>
  );
}
