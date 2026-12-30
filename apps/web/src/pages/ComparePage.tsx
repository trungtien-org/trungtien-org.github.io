import { ArrowUpRight } from "lucide-react";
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
      "Hệ sinh thái pixel hoàn chỉnh qua 5 kỷ nguyên (8-Bit, Game Boy, RPG, Win98, Neo), 113 icon pixel 16×16, dither Bayer & âm thanh 8-bit.",
    reasonEn:
      "Complete pixel ecosystem across 5 eras (8-Bit, Game Boy, RPG, Win98, Neo), 113 16×16 pixel icons, Bayer dithering & 8-bit audio.",
  },
];

export function ComparePage({ catalog, locale, onNavigate }: ComparePageProps) {
  const vi = locale === "vi";
  const bySlug = new Map(catalog.libraries.map((l) => [l.slug, l]));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      <div>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {vi ? "MA TRẬN QUYẾT ĐỊNH" : "DECISION MATRIX"}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
          {vi
            ? "Chọn Đúng Thư Viện Cho Dự Án Của Bạn"
            : "Choose the Right Library for Your Project"}
        </h1>
        <p className="mt-1.5 max-w-[66ch] text-[13px] leading-[1.6] text-muted-foreground">
          {vi
            ? "Cả 7 thư viện đều dùng chung nền React 19 + Tailwind CSS v4 + shadcn registry JSON. Không lock-in — dùng một thư viện chủ đạo hoặc kết hợp nhiều thư viện trong cùng monorepo."
            : "All 7 libraries share React 19 + Tailwind CSS v4 + shadcn registry JSON with zero lock-in. Pick one flagship world or combine across a monorepo."}
        </p>
      </div>

      {/* Full Technical Comparison Table First for Fast Scanning */}
      <section aria-labelledby="matrix-heading" className="mt-8">
        <h2 id="matrix-heading" className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
          {vi ? "Bảng So Sánh Kỹ Thuật (7 Thư Viện)" : "Technical Comparison Matrix (7 Libraries)"}
        </h2>

        <div className="mt-3.5 overflow-x-auto rounded-2xl border border-border/80 bg-card">
          <table className="tt-compare-table w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border/70 bg-muted/35 text-muted-foreground">
                <th className="px-4 py-3 font-medium">{vi ? "Thư viện" : "Library"}</th>
                <th className="px-3 py-3 font-medium">{vi ? "Phiên bản" : "Version"}</th>
                <th className="px-3 py-3 text-right font-medium">Items</th>
                <th className="px-3 py-3 text-right font-medium">UI / Blocks</th>
                <th className="px-3 py-3 text-right font-medium">Icons</th>
                <th className="px-3 py-3 text-right font-medium">Skills</th>
                <th className="px-3 py-3 font-medium">WCAG</th>
                <th className="px-3 py-3 text-right font-medium">Studios / Tpl</th>
                <th className="px-4 py-3 text-right font-medium">License</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {catalog.libraries.map((lib) => (
                <tr
                  key={lib.slug}
                  className="transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/25"
                >
                  <td className="px-4 py-3">
                    <a
                      href={lib.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-foreground hover:underline underline-offset-4"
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
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-muted-foreground">
                    {lib.studiosCount} / {lib.templatesCount}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-muted-foreground">
                    {lib.license}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border/80 bg-muted/35 font-semibold text-foreground">
                <td className="px-4 py-3">
                  {vi ? "Tổng hệ sinh thái (7 thư viện)" : "Ecosystem Total (7 libraries)"}
                </td>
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
                <td className="px-3 py-3 text-right font-mono tabular-nums">28 / 28</td>
                <td className="px-4 py-3 text-right font-mono">MIT</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Scenario Matcher — Clean Single Plane List */}
      <section aria-labelledby="scenario-heading" className="mt-14">
        <h2 id="scenario-heading" className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
          {vi ? "Gợi ý nhanh theo bài toán thực tế" : "Quick Match by Use Case"}
        </h2>

        <div className="mt-3.5 overflow-hidden rounded-2xl border border-border/80 bg-card divide-y divide-border/60">
          {SCENARIOS.map((sc) => {
            const primary = bySlug.get(sc.primarySlug);
            const secondary = bySlug.get(sc.secondarySlug);
            if (!primary || !secondary) return null;
            return (
              <article
                key={sc.id}
                className="grid gap-3 px-5 py-4 transition-[background-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/25 lg:grid-cols-12 lg:items-center lg:gap-6"
              >
                <div className="lg:col-span-4">
                  <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-foreground">
                    {vi ? sc.domainVi : sc.domainEn}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                    {primary.name} + {secondary.name}
                  </p>
                </div>

                <p className="text-xs leading-[1.6] text-muted-foreground lg:col-span-5">
                  {vi ? sc.reasonVi : sc.reasonEn}
                </p>

                <div className="flex flex-wrap items-center gap-3 lg:col-span-3 lg:justify-end">
                  <a
                    href={buildExploreHref({ lib: primary.slug })}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate(buildExploreHref({ lib: primary.slug }));
                    }}
                    className="text-xs font-medium text-muted-foreground transition-[color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground"
                  >
                    {vi ? `${primary.itemCount} mục` : `${primary.itemCount} items`}
                  </a>
                  <a
                    href={primary.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition-[background-color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted/70 active:scale-[0.97] motion-reduce:transition-none"
                  >
                    <span>{primary.name}</span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
