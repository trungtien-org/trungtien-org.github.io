import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { getThemeActionAccent, getThemeSwatches } from "../lib/theme-swatches";
import type { CatalogData, CatalogItem, ThemeEntry } from "../types/catalog";
import { isDarkMaterialTheme } from "./WorldSpecimens";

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
  const [canvas, surface, ink] = getThemeSwatches(theme.id);
  const accent = getThemeActionAccent(theme.id);
  const darkMaterial = isDarkMaterialTheme(theme.id);
  return (
    <div
      className={`specimen ${theme.lib}`}
      data-mode={mode}
      data-material-dark={darkMaterial && mode !== "light" ? "true" : undefined}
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
      className="snapshot grid min-h-[144px] place-items-center rounded-xl border border-border bg-muted p-4 transition-[border-color] duration-(--kn-dur-fast) hover:border-foreground/40"
      style={{
        backgroundColor: failed ? undefined : photo.original ? photoBackground[item.lib] : "white",
      }}
      title={`${vi ? "Ảnh tài liệu" : "Docs screenshot"} · ${item.id} · ${source}`}
      href={item.docsUrl}
      target="_blank"
      rel="noreferrer"
    >
      {failed ? (
        <span className="text-xs text-muted-foreground">
          {vi ? "Không tải được ảnh · Mở tài liệu" : "Image unavailable · Open docs"}
        </span>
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

const SAMPLE_SLUGS = new Set([
  "button",
  "action-button",
  "input",
  "textarea",
  "card",
  "dialog",
  "alert-dialog",
  "table",
  "data-table",
  "switch",
  "checkbox",
  "radio-group",
  "slider",
  "progress",
  "meter",
  "sparkline",
  "status-dot",
  "badge",
  "tag",
  "avatar",
  "avatar-group",
  "alert",
  "toast",
  "callout",
  "announcement-bar",
  "accordion",
  "collapsible",
  "kbd",
  "rating",
  "breadcrumb",
  "number-stepper",
  "select",
  "combobox",
  "tabs",
  "segmented-control",
  "copy-field",
  "empty-state",
  "pagination",
  "separator",
  "skeleton",
  "tooltip",
]);

export function hasSampleIllustration(slug: string): boolean {
  return SAMPLE_SLUGS.has(slug) || slug.endsWith("-styles") || slug.endsWith("-provider");
}

// Independent, small Motifa illustrations. Never inject untrusted registry code into the portal.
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
  const [tabIdx, setTabIdx] = useState(0);
  const [stepVal, setStepVal] = useState(2);
  const dialog = useRef<HTMLDialogElement>(null);
  const save = vi ? "Áp dụng" : "Apply";
  const saved = vi ? "Đã áp dụng" : "Applied";
  const title = vi ? "Bản mẫu giao diện" : "Design specimen";
  const label = vi ? "Tên mục" : "Label";

  const toggle = (
    <button
      type="button"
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
        <label className="grid w-full max-w-[260px] gap-1.5 text-xs">
          <span className="opacity-80">{label}</span>
          {slug === "input" ? (
            <input
              className="paper w-full !py-2 text-sm"
              disabled={disabled}
              placeholder={vi ? "Nhập nội dung…" : "Enter value…"}
            />
          ) : (
            <textarea
              className="paper w-full !py-2 text-sm"
              rows={2}
              disabled={disabled}
              placeholder={vi ? "Ghi chú ngắn…" : "Short note…"}
            />
          )}
        </label>
      );
    case "card":
      return (
        <div className="paper flex w-full max-w-[280px] items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold">{title}</div>
            <div className="text-xs opacity-75">{vi ? "Sẵn sàng kiểm thử" : "Ready to inspect"}</div>
          </div>
          {toggle}
        </div>
      );
    case "dialog":
    case "alert-dialog":
      return (
        <>
          <button
            type="button"
            className="action"
            disabled={disabled}
            onClick={() => dialog.current?.showModal()}
          >
            {selected ? saved : vi ? "Mở hộp thoại…" : "Open dialog…"}
          </button>
          <dialog ref={dialog} className="paper m-auto max-w-sm">
            <h3 className="mb-2 text-sm font-semibold">
              {vi ? "Xác nhận áp dụng?" : "Confirm changes?"}
            </h3>
            <p className="mb-4 text-xs opacity-80">
              {vi
                ? "Mẫu hộp thoại minh họa trên Motifa. Nhấn Esc hoặc nút bên dưới để đóng."
                : "Motifa dialog illustration. Press Esc or a button below to dismiss."}
            </p>
            <form method="dialog" className="flex justify-end gap-2">
              <button type="submit" className="px-3 py-1.5 text-xs font-medium">
                {vi ? "Hủy" : "Cancel"}
              </button>
              <button type="submit" className="action" onClick={() => setSelected(true)}>
                {save}
              </button>
            </form>
          </dialog>
        </>
      );
    case "table":
    case "data-table":
      return (
        <div className="paper w-full max-w-[280px] !p-2.5 text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-current/20">
                <th className="pb-1.5">{vi ? "Thành phần" : "Entry"}</th>
                <th className="pb-1.5 text-right">
                  <button type="button" disabled={disabled} onClick={() => setSelected(!selected)}>
                    {vi ? "Mã" : "Code"} {selected ? "↓" : "↑"}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {(selected ? ["Input", "Button"] : ["Button", "Input"]).map((name) => (
                <tr key={name} className="border-b border-current/10 last:border-0">
                  <td className="py-1.5 font-medium">{name}</td>
                  <td className="py-1.5 text-right font-mono opacity-80">
                    {name === "Button" ? "01" : "02"}
                  </td>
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
        <label className="paper flex items-center gap-2.5 !py-2.5 text-xs">
          <input
            role={slug === "switch" ? "switch" : undefined}
            type={slug === "radio-group" ? "radio" : "checkbox"}
            disabled={disabled}
            defaultChecked
          />
          <span>{vi ? "Bật chế độ tương phản" : "Enable contrast mode"}</span>
        </label>
      );
    case "slider":
      return (
        <div className="paper w-full max-w-[240px] space-y-1.5 !py-2.5">
          <div className="flex justify-between font-mono text-[11px] opacity-80">
            <span>{vi ? "Mức sáng" : "Level"}</span>
            <span>68%</span>
          </div>
          <input type="range" defaultValue={68} disabled={disabled} aria-label={vi ? "Mức sáng" : "Level"} className="w-full" />
        </div>
      );
    case "progress":
    case "meter":
      return (
        <div className="paper w-full max-w-[240px] space-y-1.5 !py-2.5">
          <div className="flex justify-between font-mono text-[11px] opacity-80">
            <span>{vi ? "Tiến độ" : "Progress"}</span>
            <span>64%</span>
          </div>
          <progress value={64} max={100} aria-label="64%" className="w-full" />
        </div>
      );
    case "sparkline":
      return (
        <div className="paper flex items-center gap-3 !py-2.5">
          <svg width="136" height="40" aria-hidden="true">
            <path
              d="M2 30L18 18 32 31 50 14 70 23 90 6 108 16 134 5"
              fill="none"
              stroke="var(--paint)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-mono text-xs font-semibold">+14%</span>
        </div>
      );
    case "status-dot":
    case "badge":
    case "tag":
      return (
        <span className="paper inline-flex items-center gap-2 !px-3 !py-1.5 text-xs">
          <span className="size-2 rounded-full" style={{ background: "var(--paint)" }} aria-hidden="true" />
          {vi ? "Đang hoạt động" : "Active"}
        </span>
      );
    case "avatar":
    case "avatar-group":
      return (
        <div className="flex -space-x-2">
          {(slug === "avatar" ? ["AN"] : ["AN", "BI", "CH"]).map((name) => (
            <span key={name} className="action size-9 rounded-full !p-0 text-xs">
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
        <div className="paper w-full max-w-[270px] text-xs">
          <strong className="font-semibold">✓ {saved}</strong> · {title}
        </div>
      );
    case "accordion":
    case "collapsible":
      return (
        <details className="paper w-full max-w-[260px] text-xs">
          <summary className="font-semibold">{vi ? "Chi tiết cấu hình" : "Configuration details"}</summary>
          <p className="mt-2 opacity-80">{vi ? "Tự động kế thừa token thư viện." : "Inherits library surface tokens."}</p>
        </details>
      );
    case "tabs":
    case "segmented-control": {
      const items = vi ? ["Tổng quan", "Mã nguồn", "Token"] : ["Overview", "Code", "Tokens"];
      return (
        <div className="paper flex gap-1 !p-1" role="group" aria-label="Tabs">
          {items.map((lbl, i) => (
            <button
              key={lbl}
              type="button"
              disabled={disabled}
              aria-pressed={tabIdx === i}
              onClick={() => setTabIdx(i)}
              className="rounded-sm px-2.5 py-1 text-xs font-medium"
              style={{
                background: tabIdx === i ? "var(--paint)" : "transparent",
                color: tabIdx === i ? "var(--sheet)" : "var(--print)",
              }}
            >
              {lbl}
            </button>
          ))}
        </div>
      );
    }
    case "copy-field":
      return (
        <div className="paper flex w-full max-w-[260px] items-center justify-between gap-2 !py-2 font-mono text-xs">
          <span className="truncate">trungtien-ui add button</span>
          <button type="button" className="action !min-h-7 !px-2 text-[11px]" onClick={() => setSelected(!selected)}>
            {selected ? "✓" : vi ? "Chép" : "Copy"}
          </button>
        </div>
      );
    case "empty-state":
      return (
        <div className="paper w-full max-w-[250px] text-center text-xs">
          <div className="font-semibold">{vi ? "Chưa có dữ liệu" : "Nothing here yet"}</div>
          <div className="mt-1 opacity-75">{vi ? "Tạo mục đầu tiên để bắt đầu." : "Create a first item to begin."}</div>
        </div>
      );
    case "pagination":
      return (
        <div className="paper flex items-center gap-1 !p-1.5 font-mono text-xs">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setTabIdx(n - 1)}
              className="size-7 font-semibold"
              style={{
                background: tabIdx === n - 1 ? "var(--paint)" : "transparent",
                color: tabIdx === n - 1 ? "var(--sheet)" : "var(--print)",
              }}
            >
              {n}
            </button>
          ))}
        </div>
      );
    case "separator":
      return (
        <div className="paper w-full max-w-[240px] space-y-2 text-xs">
          <div>{vi ? "Phần trên" : "Section A"}</div>
          <hr className="border-current/30" />
          <div className="opacity-75">{vi ? "Phần dưới" : "Section B"}</div>
        </div>
      );
    case "skeleton":
      return (
        <div className="paper w-full max-w-[240px] space-y-2" aria-label="Loading skeleton">
          <div className="h-3 w-2/3 rounded-xs bg-current/20" />
          <div className="h-2.5 w-full rounded-xs bg-current/12" />
          <div className="h-2.5 w-4/5 rounded-xs bg-current/12" />
        </div>
      );
    case "tooltip":
      return (
        <div className="flex flex-col items-center gap-1.5 text-xs">
          <span className="rounded-sm bg-current px-2 py-0.5 text-[11px]" style={{ color: "var(--sheet)" }}>
            {vi ? "Phím tắt ⌘K" : "Shortcut ⌘K"}
          </span>
          <span className="paper !px-3 !py-1.5">{vi ? "Di chuột vào nút" : "Hover trigger"}</span>
        </div>
      );
    case "kbd":
      return <kbd className="paper font-mono text-xs">Ctrl + K</kbd>;
    case "rating":
      return <span className="paper !px-3 !py-1.5 text-base tracking-widest">★★★★☆</span>;
    case "breadcrumb":
      return <span className="paper !px-3 !py-2 text-xs">{vi ? "Motifa / Khám phá / Nút bấm" : "Motifa / Explore / Button"}</span>;
    case "number-stepper":
      return (
        <div className="paper flex items-center gap-3 !px-2.5 !py-1.5">
          <button
            type="button"
            className="action !min-h-7 !min-w-7 !p-0"
            disabled={disabled || stepVal <= 1}
            onClick={() => setStepVal((v) => Math.max(1, v - 1))}
            aria-label={vi ? "Giảm" : "Decrease"}
          >
            −
          </button>
          <output className="font-mono text-sm font-semibold">{stepVal}</output>
          <button
            type="button"
            className="action !min-h-7 !min-w-7 !p-0"
            disabled={disabled || stepVal >= 9}
            onClick={() => setStepVal((v) => Math.min(9, v + 1))}
            aria-label={vi ? "Tăng" : "Increase"}
          >
            +
          </button>
        </div>
      );
    case "select":
    case "combobox":
      return (
        <select aria-label={label} disabled={disabled} className="paper !py-2 text-xs">
          <option>{vi ? "Tùy chọn 1" : "Option 1"}</option>
          <option>{vi ? "Tùy chọn 2" : "Option 2"}</option>
        </select>
      );
    default:
      if (slug.endsWith("-styles") || slug.endsWith("-provider"))
        return (
          <div className="grid justify-items-center gap-2">
            <span className="text-xs font-semibold">Aa · {vi ? "Token nền tảng" : "Foundation tokens"}</span>
            <div className="flex overflow-hidden rounded-md border border-current/25">
              {["canvas", "surface", "ink", "accent"].map((color) => (
                <span key={color} className="size-9" style={{ background: `var(--${color})` }} />
              ))}
            </div>
          </div>
        );
      return (
        <span data-unavailable className="text-center text-xs opacity-75">
          {vi ? "Chưa có ảnh xem trước" : "No preview available"}
        </span>
      );
  }
}
