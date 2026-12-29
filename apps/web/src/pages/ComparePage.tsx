import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { buildExploreHref } from "../lib/router";

interface ComparePageProps {
  catalog: CatalogData;
  locale: Locale;
  onNavigate: (to: string) => void;
}

interface ScenarioRow {
  id: string;
  domainVi: string;
  domainEn: string;
  primarySlug: string;
  secondarySlug: string;
  reasonVi: string;
  reasonEn: string;
}

const SCENARIOS: ScenarioRow[] = [
  {
    id: "saas",
    domainVi: "SaaS Cao cấp & Ứng dụng Người dùng",
    domainEn: "Flagship SaaS & Consumer Apps",
    primarySlug: "prism-ui",
    secondarySlug: "forma-ui",
    reasonVi:
      "Kính quang học, gốm sứ & nhôm phay CNC cùng Pointer Light Rig cho cảm giác sản phẩm tinh xảo; kết hợp Forma UI cho biểu đồ & bảng dữ liệu mật độ cao.",
    reasonEn:
      "Optical glass, glazed ceramic & anodized CNC materials with a Pointer Light Rig; pair with Forma UI for dense data grids.",
  },
  {
    id: "ai-devtools",
    domainVi: "AI Tools, DevTools & Âm thanh / IoT",
    domainEn: "AI Tools, DevTools & Audio / IoT",
    primarySlug: "dial-ui",
    secondarySlug: "forma-ui",
    reasonVi:
      "Núm xoay xúc giác, bảng điều khiển phần cứng, đồng hồ đo VU & bảng điều phối AI Agent chuẩn công nghiệp Dieter Rams / Field / Avionics.",
    reasonEn:
      "Tactile rotary knobs, hardware telemetry, VU meters and AI Agent consoles in Dieter Rams, Field and Avionics themes.",
  },
  {
    id: "publishing",
    domainVi: "Blog, Tạp chí & Nền tảng Xuất bản",
    domainEn: "Blogs, Magazines & Editorial Publishing",
    primarySlug: "folio-ui",
    secondarySlug: "inkwell-ui",
    reasonVi:
      "Đạt 10/10 WCAG AAA thực đo trên 5 chất liệu giấy (Risograph, Broadsheet, Notebook, Blueprint, Zine) với typography tiếng Việt sắc nét.",
    reasonEn:
      "10/10 measured WCAG AAA palettes across Risograph, Broadsheet, Notebook, Blueprint and Zine paper craft.",
  },
  {
    id: "edtech-vn",
    domainVi: "EdTech, Học tập & Văn hóa Việt Nam",
    domainEn: "EdTech, Storytelling & Vietnamese Heritage",
    primarySlug: "inkwell-ui",
    secondarySlug: "folio-ui",
    reasonVi:
      "Đường nét vẽ tay SVG tất định, bảng phấn lớp học (Chalk), màu nước và chất liệu tranh khắc gỗ Đông Hồ Việt Nam độc bản.",
    reasonEn:
      "Deterministic sketchy SVG outlines, classroom chalkboards, watercolor washes and authentic Vietnamese Đông Hồ woodblock craft.",
  },
  {
    id: "agency-ops",
    domainVi: "Agency, Vận hành & Terminal TUI",
    domainEn: "Agencies, Ops Consoles & High-Density TUI",
    primarySlug: "forma-ui",
    secondarySlug: "dial-ui",
    reasonVi:
      "Lưới 12 cột Thụy Sĩ, Bauhaus, Neo-Brutal, chế độ TUI bàn phím mật độ cao cùng bảng lật SplitFlapBoard & đồng hồ SBB.",
    reasonEn:
      "Swiss 12-column grid, Bauhaus, Neo-Brutalism and keyboard-first TUI mode with Solari SplitFlapBoard and SBB RailwayClock.",
  },
  {
    id: "gov-uni",
    domainVi: "Đại học, Viện nghiên cứu & Dịch vụ công Việt Nam",
    domainEn: "Universities, Research & Public Services (VN)",
    primarySlug: "gov-ui",
    secondarySlug: "folio-ui",
    reasonVi:
      "Chuẩn mực WCAG 2.2 AAA (focus vàng #FFDD00), cỡ chữ công dân A-/A/A+, VNeID SSO và trình xem/in văn bản A4 chuẩn Nghị định 30/2020/NĐ-CP.",
    reasonEn:
      "WCAG 2.2 AAA civic compliance (#FFDD00 focus), A-/A/A+ citizen font scale, VNeID SSO and Decree 30/2020/ND-CP A4 document print.",
  },
  {
    id: "game-retro",
    domainVi: "Game Indie, Công cụ Retro & Interactive Play",
    domainEn: "Indie Games, Retro Tools & Interactive Play",
    primarySlug: "nibble-ui",
    secondarySlug: "dial-ui",
    reasonVi:
      "113 items pixel hoàn chỉnh qua 5 kỷ nguyên (8-Bit, Game Boy, RPG, Win98, Neo), 113 icon pixel 16×16, dither Bayer & âm thanh 8-bit.",
    reasonEn:
      "113 pixel components across 5 eras (8-Bit, Game Boy, RPG, Win98, Neo), 113 16×16 pixel icons, Bayer dithering & 8-bit audio.",
  },
];

export function ComparePage({ catalog, locale, onNavigate }: ComparePageProps) {
  const vi = locale === "vi";
  const bySlug = new Map(catalog.libraries.map((l) => [l.slug, l]));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {vi
            ? "Chọn Đúng Thư Viện Cho Dự Án Của Bạn"
            : "Choose the Right Library for Your Project"}
        </h1>
        <p className="mt-1 max-w-[68ch] text-[13px] text-muted-foreground">
          {vi
            ? "Cả 7 thư viện đều dùng chung nền React 19 + Tailwind CSS v4 + shadcn registry JSON. Không lock-in — bạn có thể dùng một thư viện chủ đạo hoặc kết hợp nhiều thư viện trong cùng monorepo."
            : "All 7 libraries share React 19 + Tailwind CSS v4 + shadcn registry JSON with zero lock-in. Pick one flagship world or combine across a monorepo."}
        </p>
      </div>

      {/* Scenario Matcher Cards */}
      <section aria-labelledby="scenario-heading" className="mt-8">
        <h2 id="scenario-heading" className="text-base font-semibold tracking-tight text-foreground">
          {vi ? "Gợi ý nhanh theo bài toán thực tế" : "Quick Match by Use Case"}
        </h2>

        <div className="mt-4 grid gap-3.5 md:grid-cols-2">
          {SCENARIOS.map((sc) => {
            const primary = bySlug.get(sc.primarySlug);
            const secondary = bySlug.get(sc.secondarySlug);
            if (!primary || !secondary) return null;
            return (
              <article
                key={sc.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
                    {vi ? sc.domainVi : sc.domainEn}
                  </h3>
                  <span className="kn-pill-success inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                    <CheckCircle2 className="size-3" aria-hidden="true" />
                    <span>{primary.name}</span>
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {vi ? sc.reasonVi : sc.reasonEn}
                </p>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5 text-xs">
                  <span className="text-muted-foreground">
                    {vi ? "Kết hợp tốt:" : "Pairs well with:"}{" "}
                    <span className="font-medium text-foreground">{secondary.name}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={buildExploreHref({ lib: primary.slug })}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        onNavigate(buildExploreHref({ lib: primary.slug }));
                      }}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {vi ? `${primary.itemCount} mục` : `${primary.itemCount} items`}
                    </a>
                    <a
                      href={primary.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 font-medium text-primary hover:underline"
                    >
                      <span>Showcase</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Full Technical Comparison Table */}
      <section aria-labelledby="matrix-heading" className="mt-12">
        <h2 id="matrix-heading" className="text-base font-semibold tracking-tight text-foreground">
          {vi ? "Bảng So Sánh Kỹ Thuật (7 Thư Viện)" : "Technical Comparison Matrix (7 Libraries)"}
        </h2>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground">
                <th className="px-4 py-3 font-medium">{vi ? "Thư viện" : "Library"}</th>
                <th className="px-3 py-3 font-medium">{vi ? "Phiên bản" : "Version"}</th>
                <th className="px-3 py-3 text-right font-medium">Items</th>
                <th className="px-3 py-3 text-right font-medium">UI / Blocks</th>
                <th className="px-3 py-3 text-right font-medium">Icons</th>
                <th className="px-3 py-3 text-right font-medium">Skills</th>
                <th className="px-3 py-3 font-medium">WCAG</th>
                <th className="px-3 py-3 font-medium">Studios / Templates</th>
                <th className="px-4 py-3 text-right font-medium">License</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {catalog.libraries.map((lib) => (
                <tr
                  key={lib.slug}
                  className="transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/30"
                >
                  <td className="px-4 py-3">
                    <a
                      href={lib.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary"
                    >
                      <span>{lib.name}</span>
                      <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden="true" />
                    </a>
                    <div className="font-mono text-[11px] text-muted-foreground">{lib.slug}</div>
                  </td>
                  <td className="px-3 py-3 font-mono tabular-nums text-muted-foreground">
                    v{lib.version}
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-foreground">
                    {lib.itemCount}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-muted-foreground">
                    {lib.uiCount} / {lib.blockCount}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                    {lib.iconCount}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-foreground">
                    {lib.skillCount}
                  </td>
                  <td className="px-3 py-3 text-foreground">{lib.wcag}</td>
                  <td className="px-3 py-3 font-mono tabular-nums text-muted-foreground">
                    {lib.studiosCount} / {lib.templatesCount}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-muted-foreground">
                    {lib.license}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border bg-muted/40 font-semibold text-foreground">
                <td className="px-4 py-3">{vi ? "Tổng hệ sinh thái (7 thư viện)" : "Ecosystem Total (7 libraries)"}</td>
                <td className="px-3 py-3 font-mono">v{catalog.version}</td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {catalog.stats.itemCount}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {catalog.libraries.reduce((s, l) => s + l.uiCount, 0)} /{" "}
                  {catalog.libraries.reduce((s, l) => s + l.blockCount, 0)}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {catalog.stats.iconCount}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {catalog.stats.skillCount}
                </td>
                <td className="px-3 py-3">AA / AAA</td>
                <td className="px-3 py-3 font-mono tabular-nums">28 / 28</td>
                <td className="px-4 py-3 text-right font-mono">MIT</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
