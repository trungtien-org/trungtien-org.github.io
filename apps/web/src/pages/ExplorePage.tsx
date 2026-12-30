import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Eye, SlidersHorizontal } from "lucide-react";
import type { CatalogData, CatalogItem, Locale } from "../types/catalog";
import { GROUP_LABELS } from "../lib/i18n";
import { buildExploreHref } from "../lib/router";
import { searchItems } from "../lib/search";
import { getThemeSwatches } from "../lib/theme-swatches";
import { CopyButton } from "../components/CopyButton";
import {
  CountNote,
  hasSampleIllustration,
  previewFor,
  Sample,
  Snapshot,
  Stage,
} from "../components/Specimen";
import "../styles/gallery.css";

interface ExplorePageProps {
  catalog: CatalogData;
  locale: Locale;
  search: string;
  onFilter: (url: string, replace: boolean) => void;
}

const pageSize = 24;
const featured = [
  "button",
  "input",
  "dialog",
  "card",
  "data-table",
  "slider",
  "alert",
  "tabs",
  "segmented-control",
  "avatar-group",
  "rating",
  "accordion",
  "sparkline",
  "switch",
];

function DocsPreview({
  item,
  vi,
  buttonClass = "text-xs font-medium text-foreground hover:underline underline-offset-4",
}: {
  item: CatalogItem;
  vi: boolean;
  buttonClass?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={buttonClass}
        aria-label={vi ? `Thử ngay ${item.id} trong tài liệu gốc` : `Try ${item.id} in live docs`}
        onClick={() => {
          setLoading(true);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {vi ? "Thử ngay" : "Try live"}
      </button>
      <dialog
        ref={dialog}
        aria-label={item.id}
        className="m-auto w-[94vw] max-w-6xl rounded-xl border border-border bg-card text-foreground backdrop:bg-black/45"
        onClose={() => {
          setOpen(false);
          triggerRef.current?.focus();
        }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border p-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <span className="tt-pill-success shrink-0 whitespace-nowrap rounded px-2 py-0.5 font-mono text-[11px] font-medium">
              {vi ? "Tài liệu gốc" : "Live docs"}
            </span>
            <a className="min-w-0 truncate text-sm font-medium underline underline-offset-4" href={item.docsUrl} target="_blank" rel="noreferrer">
              {item.id} · {vi ? "Mở riêng" : "Open separately"} ↗
            </a>
          </div>
          <button
            type="button"
            className="control shrink-0 whitespace-nowrap !min-h-8"
            onClick={() => dialog.current?.close()}
          >
            {vi ? "Đóng" : "Close"}
          </button>
        </div>
        {loading && (
          <p role="status" className="px-4 py-2 text-xs text-muted-foreground">
            {vi
              ? "Đang tải trang tài liệu gốc… Nếu đang ngoại tuyến, dùng liên kết Mở riêng phía trên."
              : "Loading live docs… If offline, use Open separately above."}
          </p>
        )}
        {open && (
          <iframe
            loading="lazy"
            title={item.id}
            src={item.docsUrl}
            allow="clipboard-write"
            className="h-[76dvh] w-full"
            onLoad={() => setLoading(false)}
          />
        )}
      </dialog>
    </>
  );
}

export function ExplorePage({ catalog, locale, search, onFilter }: ExplorePageProps) {
  const vi = locale === "vi";
  const params = new URLSearchParams(search);
  const q = params.get("q") ?? "";
  const lib = params.get("lib") || "all";
  const group = params.get("group") || "all";
  const onlyVisual = params.get("preview") === "1";
  const [limit, setLimit] = useState(pageSize);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inspectorThemeIdx, setInspectorThemeIdx] = useState(0);

  useEffect(() => {
    setLimit(pageSize);
  }, [search]);

  const libMap = useMemo(
    () => new Map(catalog.libraries.map((l) => [l.slug, l])),
    [catalog.libraries],
  );

  const results = useMemo(() => {
    const base = catalog.items.filter(
      (item) =>
        (lib === "all" || lib === item.lib) &&
        (group === "all" || item.group === group) &&
        (!onlyVisual || Boolean(previewFor(item)) || hasSampleIllustration(item.slug)),
    );
    if (q.trim()) return searchItems(base, q);
    const picks = featured.flatMap((slug, i) => {
      const hits = base.filter((item) => item.slug === slug);
      return hits.length ? [hits[i % hits.length]] : [];
    });
    return [...picks, ...base.filter((item) => !picks.includes(item))];
  }, [catalog.items, lib, group, q, onlyVisual]);

  const inspected = useMemo(() => {
    if (!results.length) return null;
    return results.find((r) => r.id === selectedId) ?? results[0];
  }, [results, selectedId]);

  useEffect(() => {
    setInspectorThemeIdx(0);
  }, [inspected?.id]);

  const visibleItems = results.slice(0, limit);
  const visualItems = visibleItems.filter((item) => Boolean(previewFor(item)) || hasSampleIllustration(item.slug));
  const indexOnlyItems = visibleItems.filter((item) => !previewFor(item) && !hasSampleIllustration(item.slug));

  const inspectedLib = inspected ? libMap.get(inspected.lib) : undefined;
  const inspectedTheme = inspectedLib?.themes[inspectorThemeIdx] ?? inspectedLib?.themes[0];
  const inspectedPhoto = inspected ? previewFor(inspected) : undefined;

  return (
    <div className="gallery mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[28px]">
            {vi ? "Xem thành phần" : "Browse components"}
          </h1>
          <details className="mt-1.5 text-xs text-muted-foreground">
            <summary className="w-fit font-medium hover:text-foreground">
              {vi ? `Cách đếm ${catalog.items.length} mục` : `How we count ${catalog.items.length} items`}
            </summary>
            <CountNote catalog={catalog} vi={vi} />
          </details>
        </div>

        <p role="status" className="font-mono text-xs tabular-nums text-muted-foreground">
          {results.length}{" "}
          {vi
            ? "kết quả · Chọn mục để xem chi tiết & lệnh cài"
            : "results · Select any item to inspect & install"}
        </p>
      </div>

      {/* Filter Workbench Bar */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <input
          className="control w-full sm:min-w-[240px] sm:flex-1"
          type="search"
          value={q}
          aria-label={vi ? "Tìm kiếm" : "Search"}
          placeholder={vi ? "Tìm Button, hộp thoại, bảng dữ liệu…" : "Search Button, dialog, data table…"}
          onChange={(e) => onFilter(buildExploreHref({ q: e.target.value, lib, group, preview: onlyVisual }), true)}
        />
        <select
          className="control"
          value={lib}
          aria-label={vi ? "Thư viện" : "Library"}
          onChange={(e) => onFilter(buildExploreHref({ q, lib: e.target.value, group, preview: onlyVisual }), false)}
        >
          <option value="all">{vi ? "Mọi thư viện" : "All libraries"}</option>
          {catalog.libraries.map((l) => (
            <option key={l.slug} value={l.slug}>
              {l.name} ({l.itemCount})
            </option>
          ))}
        </select>
        <select
          className="control"
          value={group}
          aria-label={vi ? "Loại" : "Type"}
          onChange={(e) => onFilter(buildExploreHref({ q, lib, group: e.target.value, preview: onlyVisual }), false)}
        >
          {Object.entries(GROUP_LABELS).map(([id, label]) => (
            <option key={id} value={id}>
              {label[locale]}
            </option>
          ))}
        </select>
        <label className="control cursor-pointer gap-2 text-xs">
          <input
            type="checkbox"
            checked={onlyVisual}
            onChange={(e) =>
              onFilter(buildExploreHref({ q, lib, group, preview: e.target.checked }), false)
            }
          />
          <span>{vi ? "Có xem trước" : "Previewed only"}</span>
        </label>
        <button
          type="button"
          className="control"
          disabled={!q && lib === "all" && group === "all" && !onlyVisual}
          onClick={() => onFilter("/explore", false)}
        >
          {vi ? "Đặt lại" : "Reset"}
        </button>
      </div>

      {!results.length ? (
        <div className="my-12 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            {vi
              ? "Không có kết quả khớp bộ lọc hiện tại."
              : "No items match your current filter."}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {vi
              ? "Thử từ khóa khác như Button, Dialog, Kanban hoặc đặt lại bộ lọc."
              : "Try another keyword such as Button, Dialog, Kanban, or reset filters."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_370px]">
          {/* Left Column: Visual Specimens + Structured Spec Index */}
          <div className="min-w-0 space-y-8">
            {visualItems.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {visualItems.map((item) => {
                  const photo = previewFor(item);
                  const active = inspected?.id === item.id;
                  const libEntry = libMap.get(item.lib)!;
                  return (
                    <article
                      key={item.id}
                      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 250px" }}
                      className={`flex flex-col rounded-2xl border bg-card p-3.5 transition-[border-color] duration-(--kn-dur-fast) ${
                        active ? "border-(--motifa-accent)" : "border-border"
                      }`}
                    >
                      {photo ? (
                        <Snapshot item={item} vi={vi} />
                      ) : (
                        <Stage theme={libEntry.themes[0]}>
                          <Sample slug={item.slug} vi={vi} />
                        </Stage>
                      )}

                      <div className="mt-2.5 flex items-start justify-between gap-2 px-0.5">
                        <div className="min-w-0">
                          <h2 className="text-[15px] font-semibold text-foreground">
                            <a
                              className="hover:underline underline-offset-4"
                              href={item.docsUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {item.title} ↗
                            </a>
                          </h2>
                          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                            {item.id}
                          </p>
                        </div>
                        <span className="shrink-0 text-right text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">{item.libName}</span>
                          <span className="preview-kind block text-[11px]">
                            {photo
                              ? vi
                                ? "Ảnh tài liệu"
                                : "Screenshot"
                              : vi
                                ? "Minh họa Motifa"
                                : "Motifa sample"}
                          </span>
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                        <div className="flex items-center gap-3">
                          <DocsPreview item={item} vi={vi} />
                          <button
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className="hidden items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground lg:inline-flex"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            <span>{active ? (vi ? "Đang xem" : "Inspecting") : vi ? "Soi chi tiết" : "Inspect"}</span>
                          </button>
                        </div>

                        <details className="contents">
                          <summary className="text-xs text-muted-foreground hover:text-foreground hover:underline">
                            {vi ? "Chi tiết & cài đặt" : "Details & install"}
                          </summary>
                          <div className="mt-2 w-full space-y-2 rounded-xl border border-border bg-background p-3 text-xs">
                            {photo && (
                              <p className="text-muted-foreground">
                                {vi ? "Ảnh chụp tài liệu" : "Docs screenshot"} ·{" "}
                                {photo.original ? "Wave 6" : vi ? "bản dựng cục bộ" : "local build"}
                              </p>
                            )}
                            <p className="font-medium text-foreground">
                              {vi ? "Mô tả từ registry (EN)" : "Registry description"}
                            </p>
                            <blockquote lang="en" className="text-muted-foreground">
                              {item.description}
                            </blockquote>
                            {[item.installCmd, item.cliCmd].map((cmd) => (
                              <div key={cmd} className="flex items-center justify-between gap-2 rounded-md bg-muted/60 px-2 py-1">
                                <code className="min-w-0 truncate font-mono text-[11px]">{cmd}</code>
                                <CopyButton text={cmd} size="xs" ariaLabel={`${vi ? "Sao chép" : "Copy"} ${cmd}`} />
                              </div>
                            ))}
                            <a href={item.jsonUrl} target="_blank" rel="noreferrer" className="inline-block underline">
                              Registry JSON ↗
                            </a>
                          </div>
                        </details>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Index-Only Items: Structured Typographic Directory (NO giant empty preview boxes!) */}
            {indexOnlyItems.length > 0 && (
              <section aria-labelledby="index-only-heading">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 id="index-only-heading" className="text-sm font-semibold text-foreground">
                    {vi
                      ? `Mục chuyên biệt chưa có ảnh cắt (${indexOnlyItems.length})`
                      : `Specialized items without preview crops (${indexOnlyItems.length})`}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {vi ? "Mở tài liệu gốc để dùng trực tiếp" : "Open live docs to try directly"}
                  </span>
                </div>
                <div className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border/70">
                  {indexOnlyItems.map((item) => {
                    const active = inspected?.id === item.id;
                    const libEntry = libMap.get(item.lib)!;
                    const swatch = getThemeSwatches(libEntry.themes[0].id);
                    return (
                      <article
                        key={item.id}
                        className={`p-3.5 transition-[background-color] duration-(--kn-dur-fast) ${
                          active ? "bg-muted/45" : "hover:bg-muted/25"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="size-2.5 shrink-0 rounded-full border border-border"
                                style={{ background: swatch[3] }}
                                aria-hidden="true"
                              />
                              <h3 className="text-[14px] font-semibold text-foreground">
                                <a
                                  href={item.docsUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="hover:underline underline-offset-4"
                                >
                                  {item.title} ↗
                                </a>
                              </h3>
                              <span className="font-mono text-[11px] text-muted-foreground">
                                {item.id}
                              </span>
                              <span className="tt-pill-neutral rounded px-1.5 py-0.5 text-[11px] font-medium">
                                {GROUP_LABELS[item.group]?.[locale] ?? item.group}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground" lang="en">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                            <DocsPreview item={item} vi={vi} />
                            <button
                              type="button"
                              onClick={() => setSelectedId(item.id)}
                              className="hidden rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted lg:inline-flex"
                            >
                              {active ? (vi ? "Đang soi" : "Selected") : vi ? "Chi tiết" : "Inspect"}
                            </button>
                          </div>
                        </div>

                        <details className="mt-2">
                          <summary className="w-fit text-xs text-muted-foreground hover:text-foreground hover:underline">
                            {vi ? "Chi tiết & cài đặt" : "Details & install"}
                          </summary>
                          <div className="mt-2 space-y-2 rounded-xl border border-border bg-background p-3 text-xs">
                            <p className="text-muted-foreground">
                              {vi
                                ? "Chưa có ảnh xem trước cục bộ — mở tài liệu để xem bản dựng gốc."
                                : "No local preview yet — open documentation for the live original."}
                            </p>
                            {[item.installCmd, item.cliCmd].map((cmd) => (
                              <div key={cmd} className="flex items-center justify-between gap-2 rounded-md bg-muted/60 px-2 py-1">
                                <code className="min-w-0 truncate font-mono text-[11px]">{cmd}</code>
                                <CopyButton text={cmd} size="xs" ariaLabel={`${vi ? "Sao chép" : "Copy"} ${cmd}`} />
                              </div>
                            ))}
                            <a href={item.jsonUrl} target="_blank" rel="noreferrer" className="inline-block underline">
                              Registry JSON ↗
                            </a>
                          </div>
                        </details>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {results.length > limit && (
              <button type="button" className="control" onClick={() => setLimit(limit + pageSize)}>
                {vi ? "Xem thêm" : "Show more"} ({results.length - limit})
              </button>
            )}
          </div>

          {/* Right Column: Sticky Detail Inspector (Desktop) */}
          {inspected && inspectedLib && inspectedTheme && (
            <aside
              aria-label={vi ? "Bảng chi tiết mục đang chọn" : "Selected item inspector"}
              className="hidden lg:sticky lg:top-20 lg:block"
            >
              <div className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                    <span>{vi ? "Chi tiết mục đang chọn" : "Item inspector"}</span>
                  </div>
                  <span className="tt-pill-neutral rounded px-2 py-0.5 font-mono text-[11px]">
                    {inspected.group}
                  </span>
                </div>

                <div className="mt-3">
                  <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                    {inspected.title}
                  </h2>
                  <p className="font-mono text-xs text-muted-foreground">{inspected.id}</p>
                </div>

                <div className="mt-3">
                  {inspectedPhoto ? (
                    <Snapshot item={inspected} vi={vi} />
                  ) : hasSampleIllustration(inspected.slug) ? (
                    <>
                      <Stage theme={inspectedTheme}>
                        <Sample key={inspected.id} slug={inspected.slug} vi={vi} />
                      </Stage>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-muted-foreground">
                          {vi ? "Thử 5 chủ đề:" : "Try 5 themes:"}{" "}
                          <strong className="font-medium text-foreground">{inspectedTheme.name}</strong>
                        </span>
                        <div className="flex items-center gap-1">
                          {inspectedLib.themes.map((t, idx) => {
                            const sw = getThemeSwatches(t.id);
                            return (
                              <button
                                key={t.id}
                                type="button"
                                title={t.name}
                                aria-label={`${inspectedLib.name}: ${t.name}`}
                                aria-pressed={idx === inspectorThemeIdx}
                                onClick={() => setInspectorThemeIdx(idx)}
                                className={`grid size-5 place-items-center rounded-full border ${
                                  idx === inspectorThemeIdx ? "border-foreground scale-110" : "border-border"
                                }`}
                                style={{ background: sw[0] }}
                              >
                                <span className="size-2 rounded-full" style={{ background: sw[3] }} />
                              </button>
                            );
                          })}
                          {inspectorThemeIdx !== 0 && (
                            <button
                              type="button"
                              onClick={() => setInspectorThemeIdx(0)}
                              className="ml-1 text-[11px] text-muted-foreground underline hover:text-foreground"
                            >
                              {vi ? "Mặc định" : "Reset"}
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="rounded-xl border border-dashed border-border bg-background/70 p-4 text-xs text-muted-foreground">
                      {vi
                        ? "Mục khối chuyên biệt này chưa có ảnh cắt tĩnh trong Hub. Mở tài liệu gốc bên dưới để tương tác bản thật."
                        : "This specialized block does not have a static crop in the Hub yet. Open live docs below to try it."}
                    </div>
                  )}
                </div>

                <p className="mt-3 text-[11px] text-muted-foreground">
                  {inspectedPhoto
                    ? vi
                      ? `Nguồn: Ảnh chụp tài liệu gốc (${inspectedPhoto.original ? "Wave 6" : "bản dựng cục bộ"})`
                      : `Source: Verified docs crop (${inspectedPhoto.original ? "Wave 6" : "local build"})`
                    : hasSampleIllustration(inspected.slug)
                      ? vi
                        ? "Nguồn: Mẫu minh họa tương tác của Motifa"
                        : "Source: Motifa interactive illustration"
                      : vi
                        ? "Nguồn: Metadata trực tiếp từ registry"
                        : "Source: Direct registry metadata"}
                </p>

                <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground" lang="en">
                  {inspected.description}
                </p>

                {(inspected.dependencies.length > 0 || inspected.registryDependencies.length > 0) && (
                  <div className="mt-3 space-y-1.5 border-t border-border/70 pt-3 text-xs">
                    {inspected.dependencies.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-muted-foreground">npm:</span>
                        {inspected.dependencies.map((d) => (
                          <code key={d} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">
                            {d}
                          </code>
                        ))}
                      </div>
                    )}
                    {inspected.registryDependencies.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-muted-foreground">registry:</span>
                        {inspected.registryDependencies.map((d) => {
                          const label = d.startsWith("http") ? d.split("/").pop() ?? d : d;
                          return d.startsWith("http") ? (
                            <a
                              key={d}
                              href={d}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground hover:underline"
                            >
                              {label} ↗
                            </a>
                          ) : (
                            <code key={d} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">
                              {label}
                            </code>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 space-y-2 border-t border-border/70 pt-3">
                  {[
                    { label: "shadcn CLI", cmd: inspected.installCmd },
                    { label: "trungtien-ui", cmd: inspected.cliCmd },
                    ...(!inspectedPhoto && hasSampleIllustration(inspected.slug)
                      ? [{ label: vi ? "Chủ đề đang xem" : "Selected theme link", cmd: inspectedTheme.deepLinkUrl }]
                      : []),
                  ].map((row) => (
                    <div key={row.cmd} className="space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                        {row.label}
                      </span>
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5">
                        <code className="min-w-0 truncate font-mono text-[11px] text-foreground">
                          {row.cmd}
                        </code>
                        <CopyButton
                          text={row.cmd}
                          size="xs"
                          ariaLabel={`${vi ? "Sao chép" : "Copy"} ${row.cmd}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <DocsPreview item={inspected} vi={vi} buttonClass="control strong !min-h-8 text-xs" />
                  <a
                    href={inspected.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="control !min-h-8 text-xs"
                  >
                    <span>{vi ? "Mở tài liệu" : "Open docs"}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={inspected.jsonUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto font-mono text-xs text-muted-foreground hover:text-foreground hover:underline"
                  >
                    JSON ↗
                  </a>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
