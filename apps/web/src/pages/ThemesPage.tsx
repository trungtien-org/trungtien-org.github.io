import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { CATEGORY_LABELS } from "../lib/i18n";
import { getThemeSwatches } from "../lib/theme-swatches";
import { Sample, Stage } from "../components/Specimen";
import "../styles/gallery.css";

type SwatchPreviewKind = "card" | "button" | "input";

export function ThemesPage({ catalog, locale }: { catalog: CatalogData; locale: Locale }) {
  const vi = locale === "vi";
  const [params, setParams] = useState(() => new URLSearchParams(location.search));
  const [previewKind, setPreviewKind] = useState<SwatchPreviewKind>("card");
  const [stageMode, setStageMode] = useState("auto");

  const lib = params.get("lib") || "";
  const category = params.get("category") || "";
  const query = params.get("q") || "";

  function filter(key?: string, value?: string) {
    const next = new URLSearchParams(params);
    if (!key) ["lib", "category", "q"].forEach((k) => next.delete(k));
    else if (value) next.set(key, value);
    else next.delete(key);
    history.replaceState(null, "", `/themes${next.size ? `?${next}` : ""}`);
    setParams(next);
  }

  const filtered = catalog.themes.filter(
    (t) =>
      (!lib || t.lib === lib) &&
      (!category || t.category === category) &&
      [t.name, t.id, t.era, t.libName, t.traits, t.traitsVi]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  return (
    <div className="gallery mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[28px]">
            {catalog.themes.length} {vi ? "chủ đề chất liệu & bảng màu" : "material & color themes"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            {vi
              ? "Mỗi hệ thiết kế có 5 sắc thái riêng. Đổi kiểu mẫu minh họa hoặc mở thẳng đường dẫn chủ đề trên tài liệu gốc."
              : "Five distinct palettes per design system. Switch specimen types or open each theme directly in its live docs."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex rounded-xl border border-border bg-card p-1"
            role="group"
            aria-label={vi ? "Kiểu mẫu xem trước" : "Specimen style"}
          >
            {(
              [
                { id: "card", vi: "Thẻ nhỏ", en: "Mini card" },
                { id: "button", vi: "Nút bấm", en: "Button" },
                { id: "input", vi: "Ô nhập", en: "Input" },
              ] as const
            ).map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={previewKind === k.id}
                onClick={() => setPreviewKind(k.id)}
                className="choice !min-h-8"
              >
                {vi ? k.vi : k.en}
              </button>
            ))}
          </div>

          <select
            className="control"
            value={stageMode}
            onChange={(e) => setStageMode(e.target.value)}
            aria-label={vi ? "Chế độ nền mẫu" : "Stage color mode"}
          >
            <option value="auto">{vi ? "Nền theo chủ đề" : "Match theme"}</option>
            <option value="light">{vi ? "Ép sáng" : "Force light"}</option>
            <option value="dark">{vi ? "Ép tối" : "Force dark"}</option>
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-5 flex flex-wrap gap-2">
        <input
          type="search"
          className="control w-full sm:flex-1"
          value={query}
          onChange={(e) => filter("q", e.target.value)}
          aria-label={vi ? "Tìm chủ đề" : "Search themes"}
          placeholder={vi ? "Tìm theo tên, chất liệu (Risograph, Đông Hồ, Blueprint…)" : "Search names, materials (Risograph, Blueprint…)"}
        />
        <select
          className="control"
          value={lib}
          aria-label={vi ? "Thư viện" : "Library"}
          onChange={(e) => filter("lib", e.target.value)}
        >
          <option value="">{vi ? "Mọi thư viện" : "All libraries"}</option>
          {catalog.libraries.map((l) => (
            <option key={l.slug} value={l.slug}>
              {l.name}
            </option>
          ))}
        </select>
        <select
          className="control"
          value={category}
          aria-label={vi ? "Nhóm" : "Category"}
          onChange={(e) => filter("category", e.target.value)}
        >
          <option value="">{vi ? "Mọi nhóm" : "All categories"}</option>
          {Array.from(new Set(catalog.themes.map((t) => t.category))).map((id) => (
            <option key={id} value={id}>
              {CATEGORY_LABELS[id]?.[locale] ?? id}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="control"
          disabled={!lib && !category && !query && previewKind === "card" && stageMode === "auto"}
          onClick={() => {
            setPreviewKind("card");
            setStageMode("auto");
            filter();
          }}
        >
          {vi ? "Đặt lại" : "Reset"}
        </button>
      </div>

      <p role="status" className="my-4 font-mono text-xs tabular-nums text-muted-foreground">
        {filtered.length} / {catalog.themes.length} {vi ? "chủ đề" : "themes"}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          {vi ? "Không tìm thấy chủ đề phù hợp." : "No matching themes found."}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => {
            const swatches = getThemeSwatches(t.id);
            return (
              <article
                key={t.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-3.5"
              >
                <Stage theme={t} mode={stageMode}>
                  <Sample slug={previewKind} vi={vi} />
                </Stage>

                {/* Swatch Strip */}
                <div aria-hidden="true" className="mt-2.5 grid h-2 grid-cols-4 overflow-hidden rounded-full border border-border/70">
                  {swatches.map((color, i) => (
                    <span key={i} style={{ background: color }} />
                  ))}
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <h2 className="text-[15px] font-semibold text-foreground">{t.name}</h2>
                  <span className="font-mono text-[11px] text-muted-foreground">{t.libName}</span>
                </div>

                <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {t.theme === "civic-aaa"
                    ? vi
                      ? "Viền mực 2px và chỉ báo tiêu điểm màu vàng tương phản cao."
                      : "2px ink borders and a high-visibility yellow focus indicator."
                    : vi
                      ? t.traitsVi
                      : t.traits}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5 text-xs">
                  <span className="text-muted-foreground">{t.era}</span>
                  <a
                    className="inline-flex items-center gap-1 font-medium text-foreground hover:underline underline-offset-4"
                    href={t.deepLinkUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      {t.lib === "nibble-ui"
                        ? vi
                          ? "Danh mục chủ đề"
                          : "Theme directory"
                        : vi
                          ? "Mở chủ đề"
                          : "Open theme"}
                    </span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
