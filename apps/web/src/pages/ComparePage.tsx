import { Comparison } from "../components/Comparison";
import { CountNote } from "../components/Specimen";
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
    domainVi: "SaaS & Ứng dụng sáng tạo",
    domainEn: "Flagship SaaS & Studio Apps",
    primarySlug: "prism-ui",
    secondarySlug: "forma-ui",
    reasonVi:
      "Bề mặt kính quang học, gốm mờ và nhôm phay kết hợp ánh sáng có kiểm soát; ghép Forma UI khi cần bảng dữ liệu mật độ cao.",
    reasonEn:
      "Optical glass, matte ceramic, and anodized metal with restrained specular edges; pair with Forma UI for dense data grids.",
  },
  {
    id: "ai-devtools",
    domainVi: "AI Tools, DevTools & Âm thanh / IoT",
    domainEn: "AI Tools, DevTools & Audio / IoT",
    primarySlug: "dial-ui",
    secondarySlug: "forma-ui",
    reasonVi:
      "Núm xoay xúc giác, bảng đo phần cứng, VU meter và console điều phối theo ngôn ngữ Dieter Rams / Field / Avionics.",
    reasonEn:
      "Tactile rotary dials, hardware telemetry, VU meters, and control consoles across Dieter Rams, Field, and Avionics themes.",
  },
  {
    id: "publishing",
    domainVi: "Blog, Tạp chí & Xuất bản",
    domainEn: "Blogs, Magazines & Publishing",
    primarySlug: "folio-ui",
    secondarySlug: "inkwell-ui",
    reasonVi:
      "Năm chất liệu giấy (Risograph, Broadsheet, Notebook, Blueprint, Zine) với nhịp typography tiếng Việt rõ ràng.",
    reasonEn: "Five print stocks across Risograph, Broadsheet, Notebook, Blueprint, and Zine craft.",
  },
  {
    id: "edtech-vn",
    domainVi: "EdTech, Sổ tay & Văn hóa Việt",
    domainEn: "EdTech, Sketchbooks & Heritage",
    primarySlug: "inkwell-ui",
    secondarySlug: "folio-ui",
    reasonVi:
      "Nét mực vẽ tay tất định, bảng phấn lớp học, màu nước và chất liệu tranh khắc gỗ Đông Hồ Việt Nam.",
    reasonEn:
      "Deterministic hand-inked accents, classroom chalkboards, watercolor washes, and Vietnamese Đông Hồ woodblock craft.",
  },
  {
    id: "agency-ops",
    domainVi: "Vận hành, Triển lãm & Terminal TUI",
    domainEn: "Ops Consoles, Exhibitions & TUI",
    primarySlug: "forma-ui",
    secondarySlug: "dial-ui",
    reasonVi:
      "Lưới 12 cột Thụy Sĩ, Bauhaus, Neo-Brutal và chế độ TUI bàn phím mật độ cao cùng bảng lật SplitFlapBoard.",
    reasonEn:
      "Swiss 12-column grid, Bauhaus, Neo-Brutalism, and keyboard-first TUI mode with Solari SplitFlapBoard.",
  },
  {
    id: "gov-uni",
    domainVi: "Đại học & Dịch vụ công Việt Nam",
    domainEn: "Universities & Public Services (VN)",
    primarySlug: "gov-ui",
    secondarySlug: "folio-ui",
    reasonVi:
      "Tiêu điểm rõ ràng màu vàng, cỡ chữ công dân A-/A/A+, đặt lịch minh họa và trình xem văn bản chuẩn hành chính.",
    reasonEn:
      "High-visibility yellow focus rings, citizen font scaling, structured procedure steps, and official document views.",
  },
  {
    id: "game-retro",
    domainVi: "Game Indie & Công cụ Retro",
    domainEn: "Indie Games & Retro Tools",
    primarySlug: "nibble-ui",
    secondarySlug: "dial-ui",
    reasonVi:
      "Hệ sinh thái pixel hoàn chỉnh qua 5 kỷ nguyên (8-Bit, Game Boy, RPG, Win98, Neo) cùng 113 icon 16×16 và dither Bayer.",
    reasonEn:
      "Complete pixel ecosystem across 5 eras (8-Bit, Game Boy, RPG, Win98, Neo) with 113 16×16 pixel icons and Bayer dithering.",
  },
];

export function ComparePage({ catalog, locale, onNavigate }: ComparePageProps) {
  const vi = locale === "vi";
  const bySlug = new Map(catalog.libraries.map((l) => [l.slug, l]));

  return (
    <div className="gallery mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      <Comparison catalog={catalog} vi={vi} />

      <section aria-labelledby="matrix-heading" className="mt-12">
        <h2
          id="matrix-heading"
          className="text-base font-semibold tracking-[-0.015em] text-foreground"
        >
          {vi ? "Bảng thông số kỹ thuật (7 thư viện)" : "Technical comparison matrix (7 libraries)"}
        </h2>

        <CountNote catalog={catalog} vi={vi} />

        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="tt-compare-table w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/45 text-muted-foreground">
                <th className="px-4 py-3 font-medium">{vi ? "Thư viện" : "Library"}</th>
                <th className="px-3 py-3 font-medium">{vi ? "Phiên bản" : "Version"}</th>
                <th className="px-3 py-3 text-right font-medium">Items</th>
                <th className="px-3 py-3 text-right font-medium">UI / Blocks</th>
                <th className="px-3 py-3 text-right font-medium">Icons</th>
                <th className="px-3 py-3 text-right font-medium">Skills</th>
                <th className="px-3 py-3 font-medium">{vi ? "Nền tảng" : "Foundation"}</th>
                <th className="px-3 py-3 text-right font-medium">Studios / Tpl</th>
                <th className="px-4 py-3 text-right font-medium">License</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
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
                  <td className="px-3 py-3 text-foreground">{lib.foundationCount}</td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-muted-foreground">
                    {lib.studiosCount} / {lib.templatesCount}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-muted-foreground">{lib.license}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border bg-muted/45 font-semibold text-foreground">
                <td className="px-4 py-3">
                  {vi ? "Tổng hệ sinh thái (7 thư viện)" : "Ecosystem total (7 libraries)"}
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
                <td className="px-3 py-3">
                  {catalog.libraries.reduce((s, l) => s + l.foundationCount, 0)}
                </td>
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {catalog.libraries.reduce((s, l) => s + l.studiosCount, 0)} /{" "}
                  {catalog.libraries.reduce((s, l) => s + l.templatesCount, 0)}
                </td>
                <td className="px-4 py-3 text-right font-mono">MIT</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section aria-labelledby="scenario-heading" className="mt-12">
        <h2
          id="scenario-heading"
          className="text-base font-semibold tracking-[-0.015em] text-foreground"
        >
          {vi ? "Gợi ý chọn hệ theo bài toán thực tế" : "Quick match by product domain"}
        </h2>

        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border/70">
          {SCENARIOS.map((sc) => {
            const primary = bySlug.get(sc.primarySlug);
            const secondary = bySlug.get(sc.secondarySlug);
            if (!primary || !secondary) return null;
            return (
              <article
                key={sc.id}
                className="grid gap-3 px-5 py-4 transition-[background-color] duration-(--kn-dur-fast) hover:bg-muted/25 lg:grid-cols-12 lg:items-center lg:gap-6"
              >
                <div className="lg:col-span-4">
                  <h3 className="text-[14px] font-semibold text-foreground">
                    {vi ? sc.domainVi : sc.domainEn}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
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
                    className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
                  >
                    {vi ? `${primary.itemCount} mục` : `${primary.itemCount} items`}
                  </a>
                  <a
                    href={primary.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="control !min-h-8 !px-2.5 text-xs"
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
