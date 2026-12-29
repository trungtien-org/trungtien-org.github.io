import * as React from "react";
import { ArrowUpRight, Search, Terminal } from "lucide-react";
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
      "command": "npx",
      "args": ["-y", "@trungtien-org/ui-cli", "mcp"]
    }
  }
}`;

const CLI_SNIPPET_VI = `# Liệt kê 7 thư viện và số lượng thật
trungtien-ui libs

# Tìm kiếm trên toàn bộ 737 components
trungtien-ui search kanban

# Liệt kê 35 themes hoặc 62 AI skills
trungtien-ui themes --lib prism-ui
trungtien-ui skill list --lib gov-ui

# Cài bất kỳ component nào qua canonical HTTPS registry
trungtien-ui add prism-ui/optical-card`;

const CLI_SNIPPET_EN = `# List all 7 libraries with live counts
trungtien-ui libs

# Search across all 737 components
trungtien-ui search kanban

# Browse 35 themes or 62 AI skills
trungtien-ui themes --lib prism-ui
trungtien-ui skill list --lib gov-ui

# Install any component via canonical HTTPS registry
trungtien-ui add prism-ui/optical-card`;

const MCP_TOOLS = [
  { name: "list_libraries", descVi: "Trả đủ 7 thư viện, phiên bản, 5 themes và URL live/registry.", descEn: "Returns all 7 libraries, versions, themes and live/registry URLs." },
  { name: "list_components", descVi: "Liệt kê đủ 737 items, hỗ trợ lọc theo thư viện và loại.", descEn: "Lists all 737 items with optional library and type filters." },
  { name: "search_components", descVi: "Tìm kiếm toàn văn trên 737 components theo từ khóa VI/EN.", descEn: "Full-text search across all 737 components." },
  { name: "get_component", descVi: "Xem chi tiết metadata, dependencies, docsUrl và lệnh cài của 1 item.", descEn: "Returns full metadata, dependencies, docsUrl and install command." },
  { name: "compare_across_libraries", descVi: "So sánh cùng một khái niệm component (button, kanban, 404…) qua 7 thư viện.", descEn: "Compares a component concept across all 7 libraries." },
  { name: "list_themes", descVi: "Trả đủ 35 themes × Sáng/Tối kèm link mở trực tiếp.", descEn: "Returns all 35 themes × Light/Dark with live deep links." },
  { name: "list_skills", descVi: "Trả đủ 62 modular AI skills theo thư viện.", descEn: "Returns all 62 modular AI skills filterable by library." },
  { name: "get_install_command", descVi: "Sinh lệnh npx shadcn@latest add chuẩn HTTPS cho bất kỳ <lib>/<slug>.", descEn: "Generates the canonical npx shadcn@latest add command for any <lib>/<slug>." },
];

export function McpPage({ catalog, locale }: McpPageProps) {
  const [skillQuery, setSkillQuery] = React.useState("");
  const [skillLib, setSkillLib] = React.useState("all");
  const vi = locale === "vi";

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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
          <Terminal className="size-3.5 text-primary" aria-hidden="true" />
          <span>@trungtien-org/ui-cli v{catalog.version}</span>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
          {vi
            ? "1 Unified CLI, 1 Single MCP Server & 62 AI Skills"
            : "1 Unified CLI, 1 Single MCP Server & 62 AI Skills"}
        </h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
          {vi
            ? "Thay vì cấu hình 7 MCP server rời rạc, chỉ cần gắn duy nhất một stdio MCP server để Claude Desktop, Cursor, Windsurf hay Antigravity tra cứu, so sánh và cài đặt toàn bộ 737 components & 62 skills."
            : "Connect a single zero-dependency stdio MCP server for Claude Desktop, Cursor, Windsurf, or Antigravity to search, compare, and install all 737 components and 62 AI skills."}
        </p>
      </div>

      {/* Config & CLI Grid */}
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                {vi ? "Cấu hình 1 MCP Server (Claude · Cursor · Windsurf · Antigravity)" : "Single MCP Config (Claude · Cursor · Windsurf · Antigravity)"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {vi ? "Stdio JSON-RPC 2.0 (hỗ trợ cả Content-Length & NDJSON)" : "Stdio JSON-RPC 2.0 (supports both Content-Length & NDJSON)"}
              </p>
            </div>
            <CopyButton
              text={MCP_JSON_CONFIG}
              label={vi ? "Sao chép" : "Copy"}
              copiedLabel={vi ? "Đã chép" : "Copied"}
              ariaLabel={vi ? "Sao chép cấu hình JSON MCP" : "Copy MCP JSON config"}
            />
          </div>
          <pre className="mt-3.5 overflow-x-auto rounded-xl border border-border bg-background p-3.5 font-mono text-xs leading-relaxed text-foreground">
            <code>{MCP_JSON_CONFIG}</code>
          </pre>

          <div className="mt-4">
            <p className="text-xs font-semibold text-foreground">
              {vi ? "3 MCP Resources tích hợp sẵn" : "3 Built-in MCP Resources"}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["trungtien://llms.txt", "trungtien://catalog.json", "trungtien://registry.json"].map(
                (uri) => (
                  <span
                    key={uri}
                    className="rounded-md border border-border bg-muted/60 px-2 py-1 font-mono text-[11px] text-foreground"
                  >
                    {uri}
                  </span>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                {vi ? "Lệnh CLI hợp nhất (trungtien-ui)" : "Unified CLI Commands (trungtien-ui)"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {vi ? "Đóng gói sẵn dữ liệu offline + fallback trực tuyến" : "Ships bundled offline catalog + automatic live fallback"}
              </p>
            </div>
            <CopyButton
              text={vi ? CLI_SNIPPET_VI : CLI_SNIPPET_EN}
              label={vi ? "Sao chép" : "Copy"}
              copiedLabel={vi ? "Đã chép" : "Copied"}
              ariaLabel={vi ? "Sao chép các lệnh CLI" : "Copy CLI commands"}
            />
          </div>
          <pre className="mt-3.5 overflow-x-auto rounded-xl border border-border bg-background p-3.5 font-mono text-xs leading-relaxed text-foreground">
            <code>{vi ? CLI_SNIPPET_VI : CLI_SNIPPET_EN}</code>
          </pre>

          <div className="mt-4">
            <p className="text-xs font-semibold text-foreground">
              {vi ? "Điểm cuối AI & Registry công khai" : "Public Machine-Readable Endpoints"}
            </p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              {[
                { label: "llms.txt", href: "/llms.txt" },
                { label: "llms-full.txt", href: "/llms-full.txt" },
                { label: "catalog.json", href: "/catalog.json" },
                { label: "r/registry.json", href: "/r/registry.json" },
              ].map((ep) => (
                <a
                  key={ep.href}
                  href={ep.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-foreground hover:bg-muted"
                >
                  <span>{ep.label}</span>
                  <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 8 MCP Tools */}
      <section aria-labelledby="tools-heading" className="mt-10">
        <h2 id="tools-heading" className="text-base font-semibold tracking-tight text-foreground">
          {vi ? "8 MCP Tools Hợp Nhất" : "8 Unified MCP Tools"}
        </h2>
        <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MCP_TOOLS.map((tool) => (
            <div key={tool.name} className="rounded-xl border border-border bg-card p-3.5">
              <code className="font-mono text-xs font-semibold text-primary">{tool.name}</code>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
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
            <h2 id="skills-heading" className="text-base font-semibold tracking-tight text-foreground">
              {vi
                ? `Danh mục ${catalog.stats.skillCount} Modular AI Skills`
                : `${catalog.stats.skillCount} Modular AI Skills Directory`}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {vi
                ? "Tra cứu hướng dẫn chế tác chuyên sâu cho từng thư viện và sao chép lệnh cài trực tiếp."
                : "Browse domain-specific authoring skills across all 7 libraries with 1-click install commands."}
            </p>
          </div>
          <div role="status" className="font-mono text-xs tabular-nums text-muted-foreground">
            {formatNumber(filteredSkills.length, locale)} / {catalog.stats.skillCount} skills
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-card p-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder={
                vi
                  ? "Tìm trong 62 AI skills (vd: dither, risograph, decree, light-rig, swiss)…"
                  : "Search 62 AI skills (e.g. dither, risograph, decree, light-rig, swiss)…"
              }
              aria-label={vi ? "Tìm trong 62 AI skills" : "Search 62 AI skills"}
              className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-[13px] text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div
            className="mt-3 flex flex-wrap gap-1.5"
            role="group"
            aria-label={vi ? "Lọc skill theo thư viện" : "Filter skills by library"}
          >
            <button
              type="button"
              onClick={() => setSkillLib("all")}
              aria-pressed={skillLib === "all"}
              className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                skillLib === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              <span>{vi ? "Tất cả" : "All"}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-85">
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
                  className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  }`}
                >
                  <span>{lib.slug}</span>
                  <span className="font-mono text-[11px] tabular-nums opacity-85">
                    {lib.skillCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSkills.map((sk) => (
            <article
              key={sk.id}
              className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
                  {sk.lib}
                </span>
                <a
                  href={sk.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-primary hover:underline"
                >
                  <span>SKILL.md</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>

              <h3 className="mt-2.5 text-[14px] font-semibold tracking-tight text-foreground">
                {vi ? sk.titleVi : sk.title}
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{sk.name}</p>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {vi ? sk.summaryVi : sk.summary}
              </p>

              <div className="mt-auto pt-3">
                <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5">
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
      </section>
    </div>
  );
}
