import { useState } from "react";
import type { CatalogData, Locale } from "../types/catalog";
import { CATEGORY_LABELS } from "../lib/i18n";
import { getThemeSwatches } from "../lib/theme-swatches";
import { Sample, Stage } from "../components/Specimen";

export function ThemesPage({ catalog, locale }: { catalog: CatalogData; locale: Locale }) {
  const vi = locale === "vi";
  const [params, setParams] = useState(() => new URLSearchParams(location.search));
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
    <div className="gallery mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        {catalog.themes.length} {vi ? "chủ đề" : "themes"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {vi
          ? "Thử nút minh họa với bảng màu từng chủ đề. Chuyển sáng/tối trên thanh điều hướng hoặc mở thư viện để xem bản gốc."
          : "Try an illustrated button for each palette. Switch light/dark in the header or open the library for originals."}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <input
          type="search"
          className="control w-full sm:flex-1"
          value={query}
          onChange={(e) => filter("q", e.target.value)}
          aria-label={vi ? "Tìm chủ đề" : "Search themes"}
          placeholder={vi ? "Tìm theo tên, chất liệu…" : "Search names, materials…"}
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
        <button className="control" disabled={!lib && !category && !query} onClick={() => filter()}>
          {vi ? "Đặt lại" : "Reset"}
        </button>
      </div>
      <p role="status" className="my-4 text-muted-foreground">
        {filtered.length} {vi ? "kết quả" : "results"}
      </p>
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => (
          <article key={t.id}>
            <Stage theme={t}>
              <Sample slug="button" vi={vi} />
            </Stage>
            <div className="mt-3 flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold">{t.name}</h2>
              <div aria-hidden="true" className="flex shrink-0 gap-1">
                {getThemeSwatches(t.id).map((color, i) => (
                  <span
                    key={i}
                    className="size-4 rounded-full border border-border"
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>
            <p className="my-1 text-muted-foreground">
              {t.theme === "civic-aaa"
                ? vi
                  ? "Viền mực 2px và chỉ báo tiêu điểm màu vàng."
                  : "2px ink borders and a yellow focus indicator."
                : vi
                  ? t.traitsVi
                  : t.traits}
            </p>
            <a className="hover:underline" href={t.deepLinkUrl}>
              {t.libName} ·{" "}
              {t.lib === "nibble-ui" ? (vi ? "Danh mục chủ đề" : "Theme directory") : t.era} ↗
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
