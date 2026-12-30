import { useState } from "react";
import { ArrowRight, ArrowUpRight, Columns2, Pin, PinOff, X } from "lucide-react";
import type { CatalogData, LibraryEntry, Locale } from "../types/catalog";
import { buildExploreHref } from "../lib/router";
import { getThemeSwatches } from "../lib/theme-swatches";
import { CountNote, Snapshot } from "../components/Specimen";
import { CopyButton } from "../components/CopyButton";
import {
  WORKBENCH_TASKS,
  WORLD_CRAFT_META,
  WorldSpecimen,
  type WorkbenchTask,
} from "../components/WorldSpecimens";
import "../styles/gallery.css";

interface HomePageProps {
  catalog: CatalogData;
  locale: Locale;
  onNavigate?: (to: string) => void;
}

function findRealCrop(catalog: CatalogData, libSlug: string, slug: "button" | "input") {
  return catalog.items.find((i) => i.id === `${libSlug}/${slug}`);
}

export function HomePage({ catalog, locale, onNavigate }: HomePageProps) {
  const vi = locale === "vi";
  const [task, setTask] = useState<WorkbenchTask>("actions");
  const [themeIndices, setThemeIndices] = useState<Record<string, number>>({});
  const [pinned, setPinned] = useState<string[]>([]);
  const [mobileLib, setMobileLib] = useState(catalog.libraries[0].slug);
  const [mobileShowAll, setMobileShowAll] = useState(false);
  const [pinPreviewMode, setPinPreviewMode] = useState<"specimen" | "crops">("specimen");
  const [cropKind, setCropKind] = useState<"button" | "input">("button");

  const activeTaskMeta = WORKBENCH_TASKS.find((t) => t.id === task) ?? WORKBENCH_TASKS[0];
  const bySlug = new Map(catalog.libraries.map((l) => [l.slug, l]));

  const togglePin = (slug: string) => {
    setPinned((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 2) return [prev[1], slug];
      return [...prev, slug];
    });
  };

  const navLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(href);
  };

  const renderWorldCard = (lib: LibraryEntry, layoutClass = "") => {
    const themeIndex = themeIndices[lib.slug] ?? 0;
    const activeTheme = lib.themes[themeIndex] ?? lib.themes[0];
    const isPinned = pinned.includes(lib.slug);
    const meta = WORLD_CRAFT_META[lib.slug];

    return (
      <article
        key={lib.slug}
        data-world={lib.slug}
        className={`flex flex-col rounded-2xl border bg-card p-3.5 transition-[border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) sm:p-4 ${
          isPinned ? "border-(--motifa-accent)" : "border-border"
        } ${layoutClass}`}
      >
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h2 className="shrink-0 whitespace-nowrap text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                <a
                  href={lib.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                >
                  <span>{lib.name}</span>
                  <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </a>
              </h2>
              <span className="truncate text-xs text-muted-foreground">
                {meta ? (vi ? meta.materialVi : meta.materialEn) : ""}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {activeTheme.name} · {meta ? (vi ? meta.fitVi : meta.fitEn) : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={() => togglePin(lib.slug)}
            aria-pressed={isPinned}
            className={`control shrink-0 !min-h-8 !px-2.5 !py-1 text-xs ${isPinned ? "pinned" : ""}`}
          >
            {isPinned ? (
              <PinOff className="size-3.5" aria-hidden="true" />
            ) : (
              <Pin className="size-3.5" aria-hidden="true" />
            )}
            <span>{isPinned ? (vi ? "Đã ghim" : "Pinned") : vi ? "Ghim so" : "Pin"}</span>
          </button>
        </div>

        <WorldSpecimen theme={activeTheme} task={task} vi={vi} />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label={`${lib.name} · ${vi ? "5 chủ đề" : "5 themes"}`}
          >
            {lib.themes.map((t, i) => {
              const swatches = getThemeSwatches(t.id);
              const selected = i === themeIndex;
              return (
                <button
                  key={t.id}
                  type="button"
                  title={t.name}
                  aria-label={`${lib.name}: ${t.name}`}
                  aria-pressed={selected}
                  onClick={() => setThemeIndices((prev) => ({ ...prev, [lib.slug]: i }))}
                  className={`grid size-6 place-items-center rounded-full border transition-transform duration-(--kn-dur-fast) ${
                    selected
                      ? "scale-110 border-foreground ring-2 ring-foreground/20"
                      : "border-border hover:scale-105"
                  }`}
                  style={{ background: swatches[0] }}
                >
                  <span
                    className="size-2.5 rounded-full"
                    style={{ background: swatches[3] }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <a
              href={buildExploreHref({ lib: lib.slug })}
              onClick={(e) => navLink(e, buildExploreHref({ lib: lib.slug }))}
              className="font-medium hover:text-foreground hover:underline underline-offset-4"
            >
              {lib.itemCount} {vi ? "mục" : "items"}
            </a>
            <a
              href={`/themes?lib=${lib.slug}`}
              onClick={(e) => navLink(e, `/themes?lib=${lib.slug}`)}
              className="hover:text-foreground hover:underline underline-offset-4"
            >
              {vi ? "Chủ đề" : "Themes"}
            </a>
            <a
              href={lib.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-foreground hover:underline underline-offset-4"
            >
              {vi ? "Ví dụ gốc ↗" : "Live docs ↗"}
            </a>
          </div>
        </div>
      </article>
    );
  };

  const pinnedLibs = pinned
    .map((slug) => bySlug.get(slug))
    .filter((l): l is LibraryEntry => Boolean(l));

  const selectedMobileLib = bySlug.get(mobileLib) ?? catalog.libraries[0];

  return (
    <div className="gallery mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-8">
      {/* Compact Editorial Masthead + Task Selector Bar (Gallery starts immediately above the fold) */}
      <section aria-labelledby="motifa-table-heading" className="border-b border-border pb-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1
              id="motifa-table-heading"
              className="text-[24px] leading-[1.15] font-semibold tracking-[-0.025em] text-foreground sm:text-[30px]"
            >
              {vi
                ? "Bàn chọn 7 hệ thiết kế UI cho React"
                : "Design table for 7 React UI systems"}
            </h1>
            <p className="mt-1.5 text-[14px] text-muted-foreground">
              {vi
                ? "Thử cùng một tác vụ trên cả 7 chất liệu giao diện, đổi 5 chủ đề ngay tại chỗ hoặc ghim hai hệ để đối chiếu."
                : "Test the same UI task across all 7 visual systems, switch 5 themes in place, or pin any two side by side."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/explore"
              onClick={(e) => navLink(e, "/explore")}
              className="control strong"
            >
              <span>{vi ? "Khám phá registry" : "Explore registry"}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
            <a
              href="/compare"
              onClick={(e) => navLink(e, "/compare")}
              className="control"
            >
              <Columns2 className="size-3.5" aria-hidden="true" />
              <span>{vi ? "So sánh đầy đủ" : "Full compare"}</span>
            </a>
          </div>
        </div>

        {/* Task Switcher Strip */}
        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card p-1"
            role="group"
            aria-label={vi ? "Chọn tác vụ trưng bày" : "Select exhibition task"}
          >
            {WORKBENCH_TASKS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="choice !min-h-8"
                aria-pressed={task === item.id}
                onClick={() => setTask(item.id)}
              >
                {vi ? item.vi : item.en}
              </button>
            ))}
          </div>

          <p className="text-xs text-muted-foreground">
            {vi ? activeTaskMeta.hintVi : activeTaskMeta.hintEn}{" "}
            <span className="font-medium text-foreground">
              ({vi ? "Mẫu minh họa Motifa" : "Motifa specimens"})
            </span>
          </p>
        </div>
      </section>

      {/* Pinned Side-by-Side Comparison Dock */}
      {pinnedLibs.length > 0 && (
        <section
          aria-label={vi ? "So sánh hai hệ đã ghim" : "Pinned side-by-side comparison"}
          className="mt-5 rounded-2xl border border-(--motifa-accent)/55 bg-card p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tt-pill-accent inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium">
                <Pin className="size-3" aria-hidden="true" />
                {vi ? `Đang ghim ${pinnedLibs.length}/2` : `Pinned ${pinnedLibs.length}/2`}
              </span>
              <span className="text-sm font-semibold text-foreground">
                {pinnedLibs.map((l) => l.name).join("  vs  ")}
              </span>
              {pinnedLibs.length === 1 && (
                <span className="text-xs text-muted-foreground">
                  {vi
                    ? "— Chọn thêm 1 hệ bên dưới để đối chiếu song song:"
                    : "— Pick 1 more system below to compare side by side:"}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {pinnedLibs.length === 2 && (
                <div
                  className="flex rounded-lg border border-border bg-background p-0.5"
                  role="group"
                  aria-label={vi ? "Chế độ đối chiếu" : "Comparison view"}
                >
                  <button
                    type="button"
                    aria-pressed={pinPreviewMode === "specimen"}
                    onClick={() => setPinPreviewMode("specimen")}
                    className="choice !min-h-7 !px-2.5 text-xs"
                  >
                    {vi ? "Tác vụ đang chọn" : "Active task"}
                  </button>
                  <button
                    type="button"
                    aria-pressed={pinPreviewMode === "crops"}
                    onClick={() => setPinPreviewMode("crops")}
                    className="choice !min-h-7 !px-2.5 text-xs"
                  >
                    {vi ? "Ảnh component gốc" : "Real docs crops"}
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setPinned([])}
                className="control !min-h-8 !px-2.5 text-xs"
              >
                <X className="size-3.5" aria-hidden="true" />
                <span>{vi ? "Bỏ ghim" : "Clear"}</span>
              </button>
            </div>
          </div>

          {pinnedLibs.length === 1 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {catalog.libraries
                .filter((l) => l.slug !== pinnedLibs[0].slug)
                .map((l) => (
                  <button
                    key={l.slug}
                    type="button"
                    onClick={() => togglePin(l.slug)}
                    className="control !min-h-8 !px-2.5 text-xs"
                  >
                    + {l.name}
                  </button>
                ))}
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {pinnedLibs.map((lib) => {
                const tIdx = themeIndices[lib.slug] ?? 0;
                const activeTheme = lib.themes[tIdx] ?? lib.themes[0];
                const btnItem = findRealCrop(catalog, lib.slug, "button");
                const inputItem = findRealCrop(catalog, lib.slug, "input");
                return (
                  <div key={lib.slug} className="rounded-xl border border-border bg-background/70 p-3">
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={lib.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"
                      >
                        {lib.name} <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                      <select
                        aria-label={`${lib.name} · ${vi ? "Chủ đề đối chiếu" : "Compare theme"}`}
                        value={tIdx}
                        onChange={(e) =>
                          setThemeIndices((prev) => ({ ...prev, [lib.slug]: Number(e.target.value) }))
                        }
                        className="control !min-h-7 !px-2 !py-0.5 text-xs"
                      >
                        {lib.themes.map((t, i) => (
                          <option key={t.id} value={i}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {pinPreviewMode === "specimen" ? (
                      <WorldSpecimen theme={activeTheme} task={task} vi={vi} />
                    ) : (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {btnItem && <Snapshot item={btnItem} vi={vi} />}
                        {inputItem && <Snapshot item={inputItem} vi={vi} />}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Mobile Focused Selector (Zero auto-carousel; clear explicit choice) */}
      <section aria-label={vi ? "Chọn hệ trên màn hình nhỏ" : "Mobile system switcher"} className="mt-5 md:hidden">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-muted-foreground">
            {vi ? "Chọn hệ thiết kế" : "Choose a system"}
          </p>
          <button
            type="button"
            onClick={() => setMobileShowAll((v) => !v)}
            className="text-xs font-medium text-foreground underline underline-offset-4"
          >
            {mobileShowAll
              ? vi
                ? "Xem gọn từng hệ"
                : "Focus one at a time"
              : vi
                ? "Hiện cả 7 hệ"
                : "Show all 7"}
          </button>
        </div>

        {!mobileShowAll && (
          <>
            <div
              className="mt-2.5 flex flex-wrap gap-1.5"
              role="group"
              aria-label={vi ? "7 hệ thiết kế" : "7 design systems"}
            >
              {catalog.libraries.map((lib) => {
                const active = lib.slug === selectedMobileLib.slug;
                return (
                  <button
                    key={lib.slug}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMobileLib(lib.slug)}
                    className={`control !min-h-9 !px-2.5 text-xs ${active ? "strong" : ""}`}
                  >
                    {lib.name.replace(" UI", "")}
                  </button>
                );
              })}
            </div>
            <div className="mt-3">{renderWorldCard(selectedMobileLib)}</div>
          </>
        )}
      </section>

      {/* Main Simultaneous 7-World Exhibition Grid (Desktop 3 + 2 + 2 asymmetric drafting layout; Tablet 2-col) */}
      <section
        aria-label={vi ? "Dải trưng bày 7 hệ thiết kế" : "7 design systems exhibition"}
        className={`${mobileShowAll ? "mt-4 grid" : "mt-6 hidden md:grid"} gap-4 md:grid-cols-2 lg:grid-cols-12`}
      >
        {catalog.libraries.map((lib, idx) => {
          // Row 1: 3 systems (4+4+4) visible immediately above the fold; Row 2 & 3: 2+2 wide trays (6+6) — zero orphan!
          const span =
            idx < 3
              ? "lg:col-span-4"
              : idx === 6
                ? "md:col-span-2 lg:col-span-6"
                : "lg:col-span-6";
          return renderWorldCard(lib, span);
        })}
      </section>

      {/* Real Component Crops Strip (Verified Wave 6 Docs Crops — NOT shrunken full-page screenshots) */}
      <section aria-labelledby="real-crops-heading" className="mt-12 border-t border-border pt-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2
              id="real-crops-heading"
              className="text-lg font-semibold tracking-[-0.02em] text-foreground"
            >
              {vi ? "Ảnh chụp component gốc từ tài liệu" : "Verified component crops from docs"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {vi
                ? "Ảnh cắt trực tiếp ở tỷ lệ đọc được từ trang tài liệu gốc của từng thư viện. Nhấn ảnh để mở ví dụ thật."
                : "Cropped directly at readable scale from each library’s live documentation. Select any crop to open its docs."}
            </p>
          </div>
          <div
            className="inline-flex rounded-lg border border-border bg-card p-0.5 self-start sm:self-auto"
            role="group"
            aria-label={vi ? "Loại component chụp gốc" : "Real crop component"}
          >
            {(["button", "input"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                aria-pressed={cropKind === kind}
                onClick={() => setCropKind(kind)}
                className="choice !min-h-8 capitalize"
              >
                {kind}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {catalog.libraries.map((lib) => {
            const item = findRealCrop(catalog, lib.slug, cropKind);
            if (!item) return null;
            return (
              <div key={item.id} className="flex flex-col gap-1.5">
                <Snapshot item={item} vi={vi} />
                <div className="flex items-center justify-between px-0.5 text-xs">
                  <a
                    href={item.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-foreground hover:underline underline-offset-4"
                  >
                    {lib.name} · {item.title} ↗
                  </a>
                  <span className="text-muted-foreground">
                    {vi ? "Ảnh tài liệu" : "Docs crop"}
                  </span>
                </div>
              </div>
            );
          })}

          {/* 8th cell balances the 4-col grid with direct Compare CTA */}
          <div className="flex flex-col justify-between rounded-xl border border-dashed border-border bg-card/60 p-4">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {vi ? "Đối chiếu sâu hơn?" : "Need deeper comparison?"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {vi
                  ? `Mở bảng đối chiếu 20 nhóm component, 35 chủ đề và 2 trang tài liệu gốc cạnh nhau.`
                  : `Inspect 20 cross-world concepts, 35 themes, and live side-by-side docs pages.`}
              </p>
            </div>
            <a
              href="/compare"
              onClick={(e) => navLink(e, "/compare")}
              className="control strong mt-4 w-fit"
            >
              <span>{vi ? "Mở trang So sánh" : "Open Compare"}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Quiet Developer & Registry Metadata Band (Counts, CLI, Disclosure below the visual showcase) */}
      <section
        aria-labelledby="dev-band-heading"
        className="mt-12 rounded-2xl border border-border bg-card p-5"
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 lg:col-span-7">
            <h2
              id="dev-band-heading"
              className="text-base font-semibold tracking-[-0.015em] text-foreground"
            >
              {vi ? "Dành cho lập trình viên & trợ lý AI" : "For developers & AI assistants"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {vi
                ? "Cài bất kỳ mục nào qua shadcn CLI hoặc gắn một máy chủ MCP duy nhất (@trungtien-org/ui-cli) để tra cứu đủ 7 hệ."
                : "Install any item via the shadcn CLI or attach one stdio MCP server (@trungtien-org/ui-cli) covering all 7 systems."}
            </p>
            <details className="mt-3 text-xs text-muted-foreground">
              <summary className="w-fit font-medium text-foreground hover:underline underline-offset-4">
                {vi
                  ? `Cách đếm ${catalog.items.length} mục registry`
                  : `How we count ${catalog.items.length} registry items`}
              </summary>
              <CountNote catalog={catalog} vi={vi} />
            </details>
          </div>

          <div className="min-w-0 space-y-2.5 lg:col-span-5">
            <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2">
              <code className="min-w-0 truncate font-mono text-xs text-foreground">
                npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/button.json
              </code>
              <CopyButton
                text="npx shadcn@latest add https://trungtien-org.github.io/nibble-ui/r/button.json"
                size="xs"
                ariaLabel={vi ? "Sao chép lệnh cài mẫu" : "Copy sample install command"}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <a
                href="/mcp"
                onClick={(e) => navLink(e, "/mcp")}
                className="font-medium text-foreground hover:underline underline-offset-4"
              >
                {vi ? "Cấu hình CLI & MCP →" : "CLI & MCP setup →"}
              </a>
              <a
                href="/explore"
                onClick={(e) => navLink(e, "/explore")}
                className="text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
              >
                {vi ? "Tra cứu toàn bộ registry →" : "Browse full registry →"}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
