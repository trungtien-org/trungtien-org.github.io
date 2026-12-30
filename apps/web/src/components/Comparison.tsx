import { useState } from "react";
import { ArrowUpRight, Columns2, Pin, PinOff } from "lucide-react";
import type { CatalogData, LibraryEntry } from "../types/catalog";
import { previewFor, Sample, Snapshot, Stage } from "./Specimen";
import { WORLD_CRAFT_META } from "./WorldSpecimens";

const concepts = ["button", "input", "dialog", "card", "table"];

function findItem(catalog: CatalogData, lib: LibraryEntry, slug: string) {
  const lookup = (name: string) => catalog.items.find((i) => i.id === `${lib.slug}/${name}`);
  return lookup(slug) ?? (slug === "table" ? lookup("data-table") : undefined);
}

export function Comparison({ catalog, vi }: { catalog: CatalogData; vi: boolean }) {
  const [concept, setConcept] = useState("button");
  const [mode, setMode] = useState("auto");
  const [disabled, setDisabled] = useState(false);
  const [themes, setThemes] = useState<Record<string, number>>({});
  const [interactive, setInteractive] = useState(false);
  const hasPhotos = ["button", "input"].includes(concept);
  const photos = hasPhotos && !interactive;
  const [docs, setDocs] = useState(false);
  const [pair, setPair] = useState([0, 6]); // Nibble vs Gov default contrast
  const [pinned, setPinned] = useState<number[]>([]);

  const choose = (slug: string) => {
    setConcept(slug);
    setDocs(false);
  };

  const togglePin = (idx: number) => {
    setPinned((prev) => {
      let next: number[];
      if (prev.includes(idx)) next = prev.filter((n) => n !== idx);
      else if (prev.length >= 2) next = [prev[1], idx];
      else next = [...prev, idx];
      if (next.length === 2) setPair(next);
      return next;
    });
  };

  const hasCustomIllustrationState =
    !photos && (mode !== "auto" || disabled || Object.values(themes).some((v) => v !== 0));

  return (
    <section>
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-[28px]">
          {vi ? "So sánh giao diện 7 hệ thiết kế" : "Compare 7 design systems"}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-muted-foreground">
          {photos
            ? vi
              ? "Đang hiển thị ảnh cắt từ tài liệu gốc. Chuyển sang minh họa để đổi 5 chủ đề, chế độ sáng/tối và trạng thái vô hiệu hóa — hoặc mở hai trang tài liệu gốc song song."
              : "Showing verified documentation crops. Switch to illustrations to test 5 themes, light/dark, and disabled states — or open two live docs pages side by side."
            : vi
              ? "Minh họa tương tác của Motifa. Đổi 5 chủ đề từng hệ, kiểm tra trạng thái vô hiệu hóa hoặc mở hai trang tài liệu gốc."
              : "Motifa interactive illustrations. Switch each library’s 5 themes, test disabled states, or open two live documentation pages."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div
            className="mr-auto flex flex-wrap gap-1 rounded-xl border border-border bg-card p-1"
            role="group"
            aria-label={vi ? "Chọn thành phần so sánh" : "Choose component concept"}
          >
            {concepts.map((slug) => (
              <button
                type="button"
                className="choice !min-h-8 capitalize"
                aria-pressed={slug === concept}
                key={slug}
                onClick={() => choose(slug)}
              >
                {slug}
              </button>
            ))}
          </div>

          {hasPhotos && (
            <button type="button" className="control" onClick={() => setInteractive(!interactive)}>
              {photos ? (vi ? "Thử minh họa" : "Try illustrations") : vi ? "Ảnh gốc" : "Screenshots"}
            </button>
          )}
          {!photos && (
            <>
              <select
                className="control"
                aria-label={vi ? "Chế độ mẫu" : "Sample mode"}
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="auto">{vi ? "Theo Motifa" : "Match Motifa"}</option>
                <option value="light">{vi ? "Sáng" : "Light"}</option>
                <option value="dark">{vi ? "Tối" : "Dark"}</option>
              </select>
              <label className="control cursor-pointer gap-2">
                <input
                  type="checkbox"
                  checked={disabled}
                  onChange={(e) => setDisabled(e.target.checked)}
                />
                <span>{vi ? "Vô hiệu hóa" : "Disabled"}</span>
              </label>
              {hasCustomIllustrationState && (
                <button
                  type="button"
                  className="control"
                  onClick={() => {
                    setMode("auto");
                    setDisabled(false);
                    setThemes({});
                  }}
                >
                  {vi ? "Đặt lại mẫu" : "Reset samples"}
                </button>
              )}
            </>
          )}
          <button
            type="button"
            className={`control ${docs ? "strong" : ""}`}
            aria-expanded={docs}
            onClick={() => setDocs(!docs)}
          >
            <Columns2 className="size-3.5" aria-hidden="true" />
            <span>{vi ? "Đối chiếu bản thật" : "Compare originals"}</span>
          </button>
        </div>
      </div>

      {/* Pinned 2-System Spotlight */}
      {pinned.length === 2 && (
        <div className="mt-5 rounded-2xl border border-(--motifa-accent)/55 bg-card p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tt-pill-accent rounded-full px-2.5 py-0.5 text-xs font-medium">
                {photos
                  ? vi
                    ? "Ảnh tài liệu tĩnh"
                    : "Static docs crops"
                  : vi
                    ? "Minh họa Motifa"
                    : "Motifa illustrations"}
              </span>
              <span className="text-sm font-semibold text-foreground">
                {catalog.libraries[pinned[0]].name} vs {catalog.libraries[pinned[1]].name}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="control strong !min-h-8 text-xs"
                onClick={() => {
                  setPair([pinned[0], pinned[1]]);
                  setDocs(true);
                }}
              >
                {vi ? "Mở bản thật song song" : "Open live docs pair"}
              </button>
              <button type="button" className="control !min-h-8 text-xs" onClick={() => setPinned([])}>
                {vi ? "Bỏ ghim" : "Clear"}
              </button>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {pinned.map((libIdx) => {
              const lib = catalog.libraries[libIdx];
              const item = findItem(catalog, lib, concept);
              const tIdx = themes[lib.slug] ?? 0;
              return (
                <div key={lib.slug} className="rounded-xl border border-border bg-background/60 p-3">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                    <span>{lib.name}</span>
                    {item && (
                      <a href={item.docsUrl} target="_blank" rel="noreferrer" className="hover:underline">
                        {item.slug} ↗
                      </a>
                    )}
                  </div>
                  {photos && item ? (
                    <Snapshot key={`pin-${item.id}`} item={item} vi={vi} />
                  ) : (
                    <Stage mode={mode} theme={lib.themes[tIdx]}>
                      {item ? (
                        <Sample key={`pin-${item.id}`} slug={item.slug} disabled={disabled} vi={vi} />
                      ) : vi ? (
                        "Chưa có"
                      ) : (
                        "Unavailable"
                      )}
                    </Stage>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Live Dual-Iframe Documentation Comparator */}
      {docs && (
        <div className="mt-5 grid gap-4 rounded-2xl border border-border bg-card p-4 md:grid-cols-2">
          {pair.map((index, i) => {
            const item = findItem(catalog, catalog.libraries[index], concept);
            return (
              <div key={i} className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    className="control"
                    aria-label={`${vi ? "Tài liệu" : "Documentation"} ${i + 1}`}
                    value={index}
                    onChange={(e) =>
                      setPair(pair.map((n, k) => (k === i ? Number(e.target.value) : n)))
                    }
                  >
                    {catalog.libraries.map((lib, n) => (
                      <option key={lib.slug} value={n}>
                        {lib.name}
                      </option>
                    ))}
                  </select>
                  {item && (
                    <a
                      className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-4"
                      target="_blank"
                      rel="noreferrer"
                      href={item.docsUrl}
                    >
                      <span>{item.slug}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
                {item && (
                  <iframe
                    className="mt-2.5 h-[62dvh] w-full rounded-xl border border-border bg-background"
                    loading="lazy"
                    allow="clipboard-write"
                    title={item.id}
                    src={item.docsUrl}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Asymmetric 3 + 2 + 2 Grid (Eliminates 7th orphan card on desktop) */}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
        {catalog.libraries.map((lib, libIdx) => {
          const item = findItem(catalog, lib, concept);
          const index = themes[lib.slug] ?? 0;
          const isPinned = pinned.includes(libIdx);
          const span =
            libIdx < 3
              ? "lg:col-span-4"
              : libIdx === 6
                ? "md:col-span-2 lg:col-span-6"
                : "lg:col-span-6";
          return (
            <article
              key={lib.slug}
              className={`flex flex-col rounded-2xl p-1 ${
                isPinned ? "bg-card p-2.5 ring-1 ring-(--motifa-accent)" : ""
              } ${span}`}
            >
              {photos && item ? (
                <Snapshot key={item.id} item={item} vi={vi} />
              ) : (
                <Stage mode={mode} theme={lib.themes[index]}>
                  {item ? (
                    <Sample key={item.id} slug={item.slug} disabled={disabled} vi={vi} />
                  ) : vi ? (
                    "Chưa có"
                  ) : (
                    "Unavailable"
                  )}
                </Stage>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <a
                    className="inline-flex items-center gap-1 text-sm font-semibold hover:underline underline-offset-4"
                    href={item?.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      {lib.name} {item?.slug === "data-table" && "· Data Table"}
                    </span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  </a>
                  {WORLD_CRAFT_META[lib.slug] && (
                    <p className="text-xs text-muted-foreground">
                      {vi ? WORLD_CRAFT_META[lib.slug].fitVi : WORLD_CRAFT_META[lib.slug].fitEn}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!photos && (
                    <select
                      className="control !min-h-8 !px-2 !py-1 text-xs"
                      aria-label={`${lib.name} · ${vi ? "Chủ đề" : "Theme"}`}
                      value={index}
                      onChange={(e) => setThemes({ ...themes, [lib.slug]: Number(e.target.value) })}
                    >
                      {lib.themes.map((theme, i) => (
                        <option key={theme.id} value={i}>
                          {theme.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    aria-pressed={isPinned}
                    onClick={() => togglePin(libIdx)}
                    className={`control !min-h-8 !px-2.5 !py-1 text-xs ${isPinned ? "pinned" : ""}`}
                  >
                    {isPinned ? <PinOff className="size-3.5" aria-hidden="true" /> : <Pin className="size-3.5" aria-hidden="true" />}
                    <span>{isPinned ? (vi ? "Đã ghim" : "Pinned") : vi ? "Ghim" : "Pin"}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {photos && (
        <details className="mt-6 text-xs text-muted-foreground">
          <summary className="w-fit font-medium hover:text-foreground">
            {vi ? "Nguồn ảnh chụp tài liệu" : "Screenshot sources"}
          </summary>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.libraries.map((lib) => {
              const item = findItem(catalog, lib, concept);
              if (!item) return null;
              const source = previewFor(item)?.original
                ? "Wave 6"
                : vi
                  ? "Bản dựng cục bộ"
                  : "Local build";
              return (
                <li key={item.id}>
                  <a className="underline" href={item.docsUrl} target="_blank" rel="noreferrer">
                    {item.id}
                  </a>{" "}
                  · {source}
                </li>
              );
            })}
          </ul>
        </details>
      )}

      <details className="mt-6 rounded-2xl border border-border bg-card p-4">
        <summary className="text-sm font-semibold text-foreground">
          {vi ? "Tất cả nhóm tài liệu đối chiếu" : "All cross-world documentation groups"} ({catalog.comparisons.length})
        </summary>
        <div className="mt-4 divide-y divide-border/70">
          {catalog.comparisons.map((group) => (
            <div
              className="flex flex-col justify-between gap-2 py-2.5 sm:flex-row sm:items-center"
              key={group.key}
            >
              <strong className="text-xs font-semibold text-foreground">
                {vi ? group.labelVi : group.label}
              </strong>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                {group.entries.map((item) => (
                  <a
                    key={item.id}
                    className="hover:text-foreground hover:underline underline-offset-4"
                    href={item.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.libName.replace(" UI", "")} ↗
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
