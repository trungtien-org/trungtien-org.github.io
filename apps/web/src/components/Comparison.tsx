import { useState } from "react";
import type { CatalogData, LibraryEntry } from "../types/catalog";
import { previewFor, Sample, Snapshot, Stage } from "./Specimen";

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
  const [pair, setPair] = useState([0, 1]);
  const choose = (slug: string) => {
    setConcept(slug);
    setDocs(false);
  };
  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">
        {vi ? "So sánh giao diện" : "Compare styles"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {photos
          ? vi
            ? "Chọn ảnh chụp để mở tài liệu gốc. Thử bản minh họa để đổi màu và trạng thái."
            : "Select a screenshot to open the original docs. Try the illustrations to change palettes and states."
          : vi
            ? "Minh họa của Hub. Đổi bảng màu từng mẫu hoặc mở hai trang tài liệu để so sánh bản thật."
            : "Hub illustrations. Change each palette or open two documentation pages to compare original examples."}{" "}
      </p>
      <div className="my-5 flex flex-wrap items-center gap-2">
        <div className="mr-auto flex flex-wrap gap-1">
          {concepts.map((slug) => (
            <button
              className="choice capitalize"
              aria-pressed={slug === concept}
              key={slug}
              onClick={() => choose(slug)}
            >
              {slug}
            </button>
          ))}
        </div>
        {hasPhotos && (
          <button className="control" onClick={() => setInteractive(!interactive)}>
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
              <option value="auto">{vi ? "Theo Hub" : "Match Hub"}</option>
              <option value="light">{vi ? "Sáng" : "Light"}</option>
              <option value="dark">{vi ? "Tối" : "Dark"}</option>
            </select>
            <label className="control">
              <input
                type="checkbox"
                checked={disabled}
                onChange={(e) => setDisabled(e.target.checked)}
              />
              {vi ? "Vô hiệu hóa" : "Disabled"}
            </label>
          </>
        )}
        <button className="control" aria-expanded={docs} onClick={() => setDocs(!docs)}>
          {vi ? "Đối chiếu bản thật" : "Compare originals"}
        </button>
      </div>
      {docs && (
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          {pair.map((index, i) => {
            const item = findItem(catalog, catalog.libraries[index], concept);
            return (
              <div key={i} className="min-w-0">
                <select
                  className="control"
                  aria-label={`${vi ? "Tài liệu" : "Documentation"} ${i + 1}`}
                  value={index}
                  onChange={(e) => setPair(pair.map((n, k) => (k === i ? Number(e.target.value) : n)))}
                >
                  {catalog.libraries.map((lib, n) => (
                    <option key={lib.slug} value={n}>
                      {lib.name}
                    </option>
                  ))}
                </select>
                {item && (
                  <>
                    <a className="ml-3 underline" target="_blank" rel="noreferrer" href={item.docsUrl}>
                      {item.slug} ↗
                    </a>
                    <iframe
                      className="mt-2 h-[65dvh] w-full rounded-xl border border-border"
                      loading="lazy"
                      title={item.id}
                      src={item.docsUrl}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.libraries.map((lib) => {
          const item = findItem(catalog, lib, concept);
          const index = themes[lib.slug] ?? 0;
          return (
            <article key={lib.slug}>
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
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <a className="font-semibold hover:underline" href={item?.docsUrl}>
                  {lib.name} {item?.slug === "data-table" && "· Data Table"} ↗
                </a>
                {!photos && (
                  <select
                    className="control"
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
              </div>
            </article>
          );
        })}
      </div>
      {photos && (
        <details className="mt-6 text-muted-foreground">
          <summary>{vi ? "Nguồn ảnh chụp" : "Screenshot sources"}</summary>
          <ul className="mt-2 space-y-1">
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
                  <a className="underline" href={item.docsUrl}>
                    {item.id}
                  </a>{" "}
                  · {source}
                </li>
              );
            })}
          </ul>
        </details>
      )}
      <details className="mt-6">
        <summary className="font-medium">
          {vi ? "Tất cả nhóm tài liệu" : "All documentation groups"} ({catalog.comparisons.length})
        </summary>
        {catalog.comparisons.map((group) => (
          <div className="mt-3 flex flex-wrap gap-3" key={group.key}>
            <strong className="font-semibold">{vi ? group.labelVi : group.label}</strong>
            {group.entries.map((item) => (
              <a key={item.id} className="underline" href={item.docsUrl}>
                {item.libName} ↗
              </a>
            ))}
          </div>
        ))}
      </details>
    </section>
  );
}
