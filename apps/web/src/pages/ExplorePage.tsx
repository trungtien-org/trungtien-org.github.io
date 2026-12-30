import { useEffect, useMemo, useRef, useState } from "react";
import type { CatalogData, CatalogItem, Locale } from "../types/catalog";
import { GROUP_LABELS } from "../lib/i18n";
import { buildExploreHref } from "../lib/router";
import { searchItems } from "../lib/search";
import { CopyButton } from "../components/CopyButton";
import { CountNote, previewFor, Sample, Snapshot, Stage } from "../components/Specimen";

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
  "avatar-group",
  "rating",
  "accordion",
  "sparkline",
  "switch",
];

function DocsPreview({ item, vi }: { item: CatalogItem; vi: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  return (
    <>
      <button
        className="hover:underline"
        onClick={() => {
          setLoading(true);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {vi ? "Thử trong tài liệu" : "Try in docs"}
      </button>
      <dialog
        ref={dialog}
        aria-label={item.id}
        className="m-auto w-[94vw] max-w-6xl rounded-xl bg-card text-foreground backdrop:bg-black/40"
        onClose={() => setOpen(false)}
      >
        <div className="flex items-center justify-between gap-3 p-3">
          <a className="underline" href={item.docsUrl} target="_blank" rel="noreferrer">
            {item.id} · {vi ? "Mở riêng" : "Open separately"} ↗
          </a>
          <button className="control" onClick={() => dialog.current?.close()}>
            {vi ? "Đóng" : "Close"}
          </button>
        </div>
        {loading && (
          <p role="status" className="px-3">
            {vi ? "Đang tải tài liệu…" : "Loading documentation…"}
          </p>
        )}
        {open && (
          <iframe
            loading="lazy"
            title={item.id}
            src={item.docsUrl}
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
  const [limit, setLimit] = useState(pageSize);
  useEffect(() => setLimit(pageSize), [search]);
  const results = useMemo(() => {
    const items = catalog.items.filter(
      (item) => (lib === "all" || lib === item.lib) && (group === "all" || item.group === group),
    );
    if (q.trim()) return searchItems(items, q);
    // Lead with a mix of visible samples instead of foundation files and providers.
    const picks = featured.flatMap((slug, i) => {
      const hits = items.filter((item) => item.slug === slug);
      return hits.length ? [hits[i % hits.length]] : [];
    });
    return [...picks, ...items.filter((item) => !picks.includes(item))];
  }, [catalog, lib, group, q]);
  return (
    <div className="gallery mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        {vi ? "Khám phá registry" : "Explore the registry"}
      </h1>
      <details className="mt-2 text-muted-foreground">
        <summary>
          {vi ? `Cách đếm ${catalog.items.length} mục` : `How we count ${catalog.items.length} items`}
        </summary>
        <CountNote catalog={catalog} vi={vi} />
      </details>
      <div className="mt-5 flex flex-wrap gap-2">
        <input
          className="control w-full sm:flex-1"
          type="search"
          value={q}
          aria-label={vi ? "Tìm kiếm" : "Search"}
          placeholder={vi ? "Tìm Button, hộp thoại…" : "Search Button, dialog…"}
          onChange={(e) => onFilter(buildExploreHref({ q: e.target.value, lib, group }), true)}
        />
        <select
          className="control"
          value={lib}
          aria-label={vi ? "Thư viện" : "Library"}
          onChange={(e) => onFilter(buildExploreHref({ q, lib: e.target.value, group }), false)}
        >
          <option value="all">{vi ? "Mọi thư viện" : "All libraries"}</option>
          {catalog.libraries.map((l) => (
            <option key={l.slug} value={l.slug}>
              {l.name}
            </option>
          ))}
        </select>
        <select
          className="control"
          value={group}
          aria-label={vi ? "Loại" : "Type"}
          onChange={(e) => onFilter(buildExploreHref({ q, lib, group: e.target.value }), false)}
        >
          {Object.entries(GROUP_LABELS).map(([id, label]) => (
            <option key={id} value={id}>
              {label[locale]}
            </option>
          ))}
        </select>
        <button
          className="control"
          disabled={!q && lib === "all" && group === "all"}
          onClick={() => onFilter("/explore", false)}
        >
          {vi ? "Đặt lại" : "Reset"}
        </button>
      </div>
      <p role="status" className="my-4 text-muted-foreground">
        {results.length}{" "}
        {vi
          ? "kết quả · Mở tài liệu để thử ví dụ gốc."
          : "results · Open docs to try the original examples."}
      </p>
      {!results.length && (
        <p className="py-10 text-center">
          {vi
            ? "Không có kết quả. Đổi từ khóa hoặc đặt lại bộ lọc."
            : "No matches. Try another keyword or reset the filters."}
        </p>
      )}
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {results.slice(0, limit).map((item) => (
          <article
            key={item.id}
            style={{ contentVisibility: "auto", containIntrinsicSize: "auto 235px" }}
          >
            {previewFor(item) ? (
              <Snapshot item={item} vi={vi} />
            ) : (
              <Stage theme={catalog.libraries.find((l) => l.slug === item.lib)!.themes[0]}>
                <Sample slug={item.slug} vi={vi} />
              </Stage>
            )}
            <div className="mt-3 flex items-start justify-between gap-2">
              <h2 className="text-[15px] font-semibold">
                <a className="hover:underline" href={item.docsUrl}>
                  {item.title} ↗
                </a>
              </h2>
              <span className="shrink-0 text-right text-muted-foreground">
                {item.libName}
                <span className="preview-kind block text-xs">
                  {previewFor(item)
                    ? vi
                      ? "Ảnh tài liệu"
                      : "Screenshot"
                    : vi
                      ? "Minh họa"
                      : "Illustration"}
                </span>
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <DocsPreview item={item} vi={vi} />
              <details className="contents">
                <summary className="text-muted-foreground hover:underline">
                  {vi ? "Chi tiết & cài đặt" : "Details & install"}
                </summary>
                <div className="w-full space-y-2 rounded-lg bg-muted p-3">
                  {previewFor(item) && (
                    <p>
                      {vi ? "Ảnh chụp tài liệu" : "Docs screenshot"} ·{" "}
                      {previewFor(item)?.original ? "Wave 6" : vi ? "bản dựng cục bộ" : "local build"}
                    </p>
                  )}
                  <p className="font-medium">{vi ? "Mô tả từ registry (EN)" : "Registry description"}</p>
                  <blockquote lang="en">{item.description}</blockquote>
                  {[item.installCmd, item.cliCmd].map((cmd) => (
                    <div key={cmd} className="flex items-center justify-between gap-2">
                      <code className="min-w-0 text-xs">{cmd}</code>
                      <CopyButton text={cmd} ariaLabel={`${vi ? "Sao chép" : "Copy"} ${cmd}`} />
                    </div>
                  ))}
                  <a href={item.jsonUrl} className="underline">
                    Registry JSON ↗
                  </a>
                </div>
              </details>
            </div>
          </article>
        ))}
      </div>
      {results.length > limit && (
        <button className="control mt-6" onClick={() => setLimit(limit + pageSize)}>
          {vi ? "Xem thêm" : "Show more"} ({results.length - limit})
        </button>
      )}
    </div>
  );
}
