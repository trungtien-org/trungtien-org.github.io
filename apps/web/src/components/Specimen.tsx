import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { getThemeSwatches } from "../lib/theme-swatches";
import type { CatalogData, CatalogItem, ThemeEntry } from "../types/catalog";

export function CountNote({ catalog, vi }: { catalog: CatalogData; vi: boolean }) {
  const count = (group: string) => catalog.items.filter((item) => item.group === group).length;
  return (
    <p className="mt-2 max-w-[90ch] text-[13px] leading-relaxed text-muted-foreground">
      {vi
        ? `${catalog.items.length} mục registry gồm ${count("ui")} UI (cả provider), ${count("block")} khối (gồm mẫu trang) và ${count("foundation")} bộ định kiểu nền tảng. ${catalog.stats.iconCount} biểu tượng được đếm riêng, không cộng từng hình vào tổng.`
        : `${catalog.items.length} registry items: ${count("ui")} UI entries (including providers), ${count("block")} blocks (including templates) and ${count("foundation")} foundation styles. The ${catalog.stats.iconCount} individual icons are counted separately.`}
    </p>
  );
}

export function Stage({
  theme,
  mode,
  children,
}: {
  theme: ThemeEntry;
  mode?: string;
  children: ReactNode;
}) {
  const [canvas, surface, ink, accent] = getThemeSwatches(theme.id);
  return (
    <div
      className={`specimen ${theme.lib}`}
      data-mode={mode}
      style={
        {
          "--canvas": canvas,
          "--surface": surface,
          "--ink": ink,
          "--accent": accent,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

// Extend each Wave 6 crop's edge color, not the surrounding Hub theme.
const photoBackground: Record<string, string> = {
  "nibble-ui": "rgb(247 243 227)",
  "dial-ui": "rgb(239 236 227)",
  "folio-ui": "rgb(249 247 242)",
  "inkwell-ui": "rgb(255 253 249)",
  "prism-ui": "rgb(23 34 61)",
  "forma-ui": "rgb(250 250 248)",
  "gov-ui": "white",
};

// Only files explicitly reviewed and promoted here enter the Vite asset graph.
// no-inline keeps even tiny previews out of the JS bundle.
const reviewed = import.meta.glob<string>("../previews/*/*.webp", {
  import: "default",
  query: "?url&no-inline",
  eager: true,
});

export function previewFor(item: CatalogItem, photos = reviewed) {
  const local = photos[`../previews/${item.id}.webp`];
  if (local) return { src: local, original: false };
  if (item.slug === "button" || item.slug === "input") {
    return { src: `/previews/${item.id}.png`, original: true };
  }
}

export function Snapshot({ item, vi }: { item: CatalogItem; vi: boolean }) {
  const [failed, setFailed] = useState(false);
  const photo = previewFor(item);
  if (!photo) return null;
  const source = photo.original ? "Wave 6" : vi ? "bản dựng cục bộ" : "local build";
  return (
    <a
      className="snapshot grid min-h-[136px] place-items-center rounded-xl border border-border bg-muted p-4"
      style={{
        backgroundColor: failed ? undefined : photo.original ? photoBackground[item.lib] : "white",
      }}
      title={`${vi ? "Ảnh tài liệu" : "Docs screenshot"} · ${item.id} · ${source}`}
      href={item.docsUrl}
    >
      {failed ? (
        vi ? (
          "Không tải được ảnh · Mở tài liệu"
        ) : (
          "Image unavailable · Open docs"
        )
      ) : (
        <img
          loading="lazy"
          onError={() => setFailed(true)}
          src={photo.src}
          alt={`${vi ? "Ảnh tài liệu" : "Docs screenshot"} · ${item.id}`}
          className="max-w-full rounded-sm object-scale-down"
          style={{ height: !photo.original ? 124 : item.slug === "button" ? 60 : 68 }}
        />
      )}
    </a>
  );
}

// Independent, small illustrations. Never inject untrusted registry code into the portal.
export function Sample({
  slug,
  vi,
  disabled = false,
}: {
  slug: string;
  vi: boolean;
  disabled?: boolean;
}) {
  const [selected, setSelected] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const save = vi ? "Lưu vé" : "Save ticket";
  const saved = vi ? "Đã lưu" : "Saved";
  const route = "Hà Nội → Huế";
  const label = vi ? "Hành khách" : "Passenger";
  const toggle = (
    <button
      className="action"
      disabled={disabled}
      onClick={() => setSelected(!selected)}
      aria-pressed={selected}
    >
      {selected ? `✓ ${saved}` : save}
    </button>
  );
  switch (slug) {
    case "button":
    case "action-button":
      return toggle;
    case "input":
    case "textarea":
      return (
        <label className="grid gap-1">
          {label}
          {slug === "input" ? (
            <input className="paper" disabled={disabled} placeholder="An" />
          ) : (
            <textarea className="paper" placeholder="An" />
          )}
        </label>
      );
    case "card":
      return (
        <div className="paper flex items-center gap-3">
          <span>{route}</span>
          {toggle}
        </div>
      );
    case "dialog":
    case "alert-dialog":
      return (
        <>
          <button className="action" disabled={disabled} onClick={() => dialog.current?.showModal()}>
            {selected ? saved : save}…
          </button>
          <dialog ref={dialog} className="paper m-auto">
            <h3 className="mb-3">
              {save}? · {route}
            </h3>
            <form method="dialog" className="flex gap-4">
              <button>{vi ? "Hủy" : "Cancel"}</button>
              <button className="action" onClick={() => setSelected(true)}>
                {save}
              </button>
            </form>
          </dialog>
        </>
      );
    case "table":
    case "data-table":
      return (
        <div className="paper">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>{label}</th>
                <th>
                  <button disabled={disabled} onClick={() => setSelected(!selected)}>
                    {vi ? "Ghế" : "Seat"} {selected ? "↓" : "↑"}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {(selected ? ["Bình", "An"] : ["An", "Bình"]).map((name) => (
                <tr key={name}>
                  <td className="pr-12">{name}</td>
                  <td>{name === "An" ? "01" : "02"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "switch":
    case "checkbox":
    case "radio-group":
      return (
        <label className="flex items-center gap-2">
          <input
            role={slug === "switch" ? "switch" : undefined}
            type={slug === "radio-group" ? "radio" : "checkbox"}
            defaultChecked
          />
          {save}
        </label>
      );
    case "slider":
      return <input type="range" aria-label={vi ? "Âm lượng" : "Volume"} />;
    case "progress":
    case "meter":
      return <progress value={64} max={100} aria-label="64%" />;
    case "sparkline":
      return (
        <svg width="160" height="50" aria-hidden="true">
          <path
            d="M0 35L19 20 34 38 55 16 76 27 96 5 113 19 138 13 159 3"
            fill="none"
            stroke="var(--paint)"
            strokeWidth="3"
          />
        </svg>
      );
    case "status-dot":
    case "badge":
    case "tag":
      return <span className="paper">● {saved}</span>;
    case "avatar":
    case "avatar-group":
      return (
        <div className="flex -space-x-1">
          {(slug === "avatar" ? ["A"] : ["A", "B", "C"]).map((name) => (
            <span key={name} className="action rounded-full">
              {name}
            </span>
          ))}
        </div>
      );
    case "alert":
    case "toast":
    case "callout":
    case "announcement-bar":
      return (
        <div className="paper">
          ✓ {saved} · {route}
        </div>
      );
    case "accordion":
    case "collapsible":
      return (
        <details className="paper">
          <summary>{route}</summary>An · 01
        </details>
      );
    case "kbd":
      return <kbd className="paper">Ctrl + K</kbd>;
    case "rating":
      return <span className="text-xl">★★★★☆</span>;
    case "breadcrumb":
      return <span>{vi ? "Trang chủ / Vé / Huế" : "Home / Tickets / Huế"}</span>;
    case "number-stepper":
      return <input type="number" aria-label={label} min="1" defaultValue="2" className="paper" />;
    case "select":
    case "combobox":
      return (
        <select aria-label={label} className="paper">
          <option>An</option>
          <option>Bình</option>
        </select>
      );
    default:
      if (slug.endsWith("-styles") || slug.endsWith("-provider"))
        return (
          <div className="grid justify-items-center gap-2">
            <span>Aa · {vi ? "Bảng màu" : "Palette"}</span>
            <div className="flex overflow-hidden rounded-md">
              {["canvas", "surface", "ink", "accent"].map((color) => (
                <span key={color} className="size-9" style={{ background: `var(--${color})` }} />
              ))}
            </div>
          </div>
        );
      return (
        <span data-unavailable className="text-center text-xs">
          {vi ? "Chưa có ảnh xem trước" : "No preview available"}
        </span>
      );
  }
}
