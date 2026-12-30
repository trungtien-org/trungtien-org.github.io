import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { copyToClipboard } from "../lib/clipboard";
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

// Independent, small interactive Motifa illustrations. Never inject untrusted registry code into the portal.
export function Sample({
  slug,
  vi,
  disabled = false,
}: {
  slug: string;
  vi: boolean;
  disabled?: boolean;
}) {
  const uid = useId();
  const [selected, setSelected] = useState(false);
  const [tabIdx, setTabIdx] = useState(0);
  const [stepVal, setStepVal] = useState(2);
  const [sliderVal, setSliderVal] = useState(68);
  const [progressVal, setProgressVal] = useState(64);
  const [ratingVal, setRatingVal] = useState(4);
  const [checked, setChecked] = useState(true);
  const [radioVal, setRadioVal] = useState("a");
  const [inputVal, setInputVal] = useState("");
  const [inputSubmitted, setInputSubmitted] = useState<string | null>(null);
  const [inputErr, setInputErr] = useState("");
  const [tableQuery, setTableQuery] = useState("");
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [selectVal, setSelectVal] = useState("opt1");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const copyTimerRef = useRef<number | null>(null);
  const copySeqRef = useRef(0);
  const [dismissed, setDismissed] = useState(false);
  const [emptyCreated, setEmptyCreated] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    [],
  );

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
    case "textarea": {
      const submitInput = () => {
        if (!inputVal.trim()) {
          setInputErr(vi ? "Vui lòng nhập nội dung." : "Please enter a value.");
          setInputSubmitted(null);
          return;
        }
        setInputErr("");
        setInputSubmitted(inputVal.trim());
      };
      return (
        <div className="grid w-full max-w-[270px] gap-1.5 text-xs">
          <label className="grid gap-1">
            <span className="opacity-80">{label}</span>
            {slug === "input" ? (
              <input
                className="paper w-full !py-1.5 text-sm"
                disabled={disabled}
                value={inputVal}
                aria-invalid={Boolean(inputErr)}
                onChange={(e) => {
                  setInputVal(e.target.value);
                  setInputErr("");
                }}
                placeholder={vi ? "Nhập nội dung…" : "Enter value…"}
              />
            ) : (
              <textarea
                className="paper w-full !py-1.5 text-sm"
                rows={2}
                disabled={disabled}
                value={inputVal}
                aria-invalid={Boolean(inputErr)}
                onChange={(e) => {
                  setInputVal(e.target.value);
                  setInputErr("");
                }}
                placeholder={vi ? "Ghi chú ngắn…" : "Short note…"}
              />
            )}
          </label>
          {inputErr && (
            <span role="alert" className="font-medium" style={{ color: "var(--paint)" }}>
              {inputErr}
            </span>
          )}
          <div className="flex items-center justify-between gap-2">
            <output className="truncate opacity-80">
              {inputSubmitted
                ? `${vi ? "Đã nhận" : "Saved"}: ${inputSubmitted}`
                : `${inputVal.length} ${vi ? "ký tự" : "chars"}`}
            </output>
            <button type="button" disabled={disabled} onClick={submitInput} className="action !min-h-7 !px-2.5 !py-0.5 text-[11px]">
              {vi ? "Kiểm tra" : "Check"}
            </button>
          </div>
        </div>
      );
    }

    case "card":
      return (
        <div className="paper flex w-full max-w-[280px] items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold">{title}</div>
            <output className="block text-xs opacity-75">
              {selected ? (vi ? "Đã kích hoạt mẫu" : "Specimen active") : vi ? "Sẵn sàng kiểm thử" : "Ready to inspect"}
            </output>
          </div>
          {toggle}
        </div>
      );

    case "dialog":
    case "alert-dialog":
      return (
        <>
          <button
            ref={triggerRef}
            type="button"
            className="action"
            disabled={disabled}
            onClick={() => dialog.current?.showModal()}
          >
            {selected ? `✓ ${saved}` : vi ? "Mở hộp thoại…" : "Open dialog…"}
          </button>
          <dialog
            ref={dialog}
            className="paper m-auto max-w-sm"
            onClose={() => {
              triggerRef.current?.focus();
            }}
          >
            <h3 className="mb-2 text-sm font-semibold">
              {vi ? "Xác nhận áp dụng?" : "Confirm changes?"}
            </h3>
            <p className="mb-4 text-xs opacity-80">
              {vi
                ? "Mẫu hộp thoại minh họa trên Motifa. Nhấn Esc hoặc chọn nút để đóng và trả focus."
                : "Motifa dialog illustration. Press Esc or choose an action to close and return focus."}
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
    case "data-table": {
      const baseRows = [
        { name: "Button", code: "01" },
        { name: "Input", code: "02" },
        { name: "Dialog", code: "03" },
      ];
      const filtered = baseRows
        .filter((r) => r.name.toLowerCase().includes(tableQuery.trim().toLowerCase()))
        .sort((a, b) => (selected ? b.code.localeCompare(a.code) : a.code.localeCompare(b.code)));
      return (
        <div className="paper w-full max-w-[290px] space-y-1.5 !p-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <input
              type="search"
              disabled={disabled}
              value={tableQuery}
              onChange={(e) => setTableQuery(e.target.value)}
              aria-label={vi ? "Lọc bảng mẫu" : "Filter sample table"}
              placeholder={vi ? "Lọc dòng…" : "Filter rows…"}
              className="min-w-0 flex-1 border-b border-current/30 bg-transparent py-0.5 text-xs"
            />
            <output className="shrink-0 font-mono text-[11px] opacity-75">
              {selectedRow ? selectedRow : `${filtered.length}/3`}
            </output>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-current/20">
                <th className="pb-1">{vi ? "Thành phần" : "Entry"}</th>
                <th className="pb-1 text-right">
                  <button type="button" disabled={disabled} onClick={() => setSelected(!selected)}>
                    {vi ? "Mã" : "Code"} {selected ? "↓" : "↑"}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.name}
                  className="border-b border-current/10 last:border-0"
                  style={{ background: selectedRow === row.name ? "var(--rule)" : "transparent" }}
                >
                  <td className="py-1 font-medium">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedRow(selectedRow === row.name ? null : row.name)}
                      className="text-left hover:underline"
                    >
                      {row.name}
                    </button>
                  </td>
                  <td className="py-1 text-right font-mono opacity-80">{row.code}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "switch":
    case "checkbox":
      return (
        <label className="paper flex items-center gap-2.5 !py-2.5 text-xs">
          <input
            role={slug === "switch" ? "switch" : undefined}
            type="checkbox"
            disabled={disabled}
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
          <span>
            {checked
              ? vi
                ? "Tương phản cao: Bật"
                : "High contrast: On"
              : vi
                ? "Tương phản cao: Tắt"
                : "High contrast: Off"}
          </span>
        </label>
      );

    case "radio-group":
      return (
        <div className="paper flex items-center gap-3 !py-2 text-xs" role="radiogroup" aria-label={vi ? "Chọn mật độ" : "Density"}>
          {[
            { id: "a", label: vi ? "Gọn" : "Compact" },
            { id: "b", label: vi ? "Rộng" : "Spacious" },
          ].map((opt) => (
            <label key={opt.id} className="inline-flex items-center gap-1.5">
              <input
                type="radio"
                name={`rg-${uid}`}
                disabled={disabled}
                checked={radioVal === opt.id}
                onChange={() => setRadioVal(opt.id)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      );

    case "slider":
      return (
        <div className="paper w-full max-w-[250px] space-y-1.5 !py-2.5">
          <div className="flex items-center justify-between font-mono text-[11px] opacity-85">
            <span>{vi ? "Mức sáng" : "Level"}</span>
            <output>{sliderVal}%</output>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderVal}
            disabled={disabled}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            aria-label={vi ? "Mức sáng" : "Level"}
            className="w-full"
          />
        </div>
      );

    case "progress":
    case "meter":
      return (
        <div className="paper w-full max-w-[250px] space-y-2 !py-2.5">
          <div className="flex items-center justify-between font-mono text-[11px] opacity-85">
            <span>{vi ? "Tiến độ" : "Progress"}</span>
            <output>{progressVal}%</output>
          </div>
          <progress value={progressVal} max={100} aria-label={`${progressVal}%`} className="w-full" />
          <div className="flex justify-end gap-1.5 text-[11px]">
            <button
              type="button"
              disabled={disabled || progressVal <= 0}
              onClick={() => setProgressVal((v) => Math.max(0, v - 16))}
              className="rounded border border-current/35 px-2 py-0.5 font-mono"
            >
              −16
            </button>
            <button
              type="button"
              disabled={disabled || progressVal >= 100}
              onClick={() => setProgressVal((v) => Math.min(100, v + 16))}
              className="rounded border border-current/35 px-2 py-0.5 font-mono"
            >
              +16
            </button>
          </div>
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
        <button
          type="button"
          disabled={disabled}
          aria-pressed={selected}
          onClick={() => setSelected(!selected)}
          className="paper inline-flex items-center gap-2 !px-3 !py-1.5 text-xs"
        >
          <span
            className="size-2 rounded-full"
            style={{ background: selected ? "var(--rule)" : "var(--paint)" }}
            aria-hidden="true"
          />
          <span>{selected ? (vi ? "Tạm dừng" : "Paused") : vi ? "Đang hoạt động" : "Active"}</span>
        </button>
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
      return dismissed ? (
        <button type="button" disabled={disabled} onClick={() => setDismissed(false)} className="action !min-h-8 text-xs">
          {vi ? "Hiện lại thông báo" : "Restore notice"}
        </button>
      ) : (
        <div className="paper flex w-full max-w-[275px] items-center justify-between gap-2 text-xs">
          <span>
            <strong className="font-semibold">✓ {saved}</strong> · {title}
          </span>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setDismissed(true)}
            aria-label={vi ? "Ẩn thông báo" : "Dismiss notice"}
            className="rounded border border-current/30 px-1.5 py-0.5 text-[11px]"
          >
            ×
          </button>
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
      const items = vi
        ? [
            { label: "Tổng quan", body: "Xem nhanh thành phần." },
            { label: "Mã nguồn", body: "Sao chép file vào dự án." },
            { label: "Token", body: "Kế thừa biến màu OKLCH." },
          ]
        : [
            { label: "Overview", body: "Quick component view." },
            { label: "Source", body: "Copy code into your repo." },
            { label: "Tokens", body: "Inherits OKLCH variables." },
          ];
      return (
        <div className="grid w-full max-w-[270px] gap-1.5">
          <div className="paper flex gap-1 !p-1" role="tablist" aria-label="Tabs">
            {items.map((it, i) => (
              <button
                key={it.label}
                type="button"
                role="tab"
                disabled={disabled}
                aria-selected={tabIdx === i}
                onClick={() => setTabIdx(i)}
                className="flex-1 rounded-sm px-2 py-1 text-xs font-medium"
                style={{
                  background: tabIdx === i ? "var(--paint)" : "transparent",
                  color: tabIdx === i ? "var(--sheet)" : "var(--print)",
                }}
              >
                {it.label}
              </button>
            ))}
          </div>
          <output className="text-center text-xs opacity-80">{items[tabIdx].body}</output>
        </div>
      );
    }

    case "copy-field": {
      const cmd = "trungtien-ui add nibble-ui/button";
      const doCopy = async () => {
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
          copyTimerRef.current = null;
        }
        const seq = ++copySeqRef.current;
        const ok = await copyToClipboard(cmd);
        if (seq !== copySeqRef.current) return;
        if (!ok) {
          setCopyStatus("error");
          return;
        }
        setCopyStatus("copied");
        copyTimerRef.current = window.setTimeout(() => {
          if (seq === copySeqRef.current) {
            setCopyStatus("idle");
            copyTimerRef.current = null;
          }
        }, 1600);
      };
      return (
        <div className="grid w-full max-w-[275px] gap-1" data-copy-field-state={copyStatus}>
          <div className="paper flex items-center justify-between gap-2 !py-1.5 font-mono text-xs">
            <code className="select-all truncate">{cmd}</code>
            <button
              type="button"
              disabled={disabled}
              data-copy-state={copyStatus}
              className="action !min-h-7 !px-2 text-[11px]"
              onClick={doCopy}
            >
              {copyStatus === "copied" ? "✓" : copyStatus === "error" ? (vi ? "Thử lại" : "Retry") : vi ? "Chép" : "Copy"}
            </button>
          </div>
          {copyStatus !== "idle" && (
            <output role="status" className="text-center text-[11px] opacity-85">
              {copyStatus === "copied"
                ? vi
                  ? "Đã chép vào clipboard"
                  : "Copied to clipboard"
                : vi
                  ? "Không thể sao chép — chọn lệnh để chép tay hoặc thử lại"
                  : "Copy blocked — select text manually or retry"}
            </output>
          )}
        </div>
      );
    }

    case "empty-state":
      return (
        <div className="paper w-full max-w-[255px] space-y-2 text-center text-xs">
          {emptyCreated ? (
            <>
              <div className="font-semibold">{vi ? "Đã thêm 1 mục mẫu" : "1 sample item created"}</div>
              <button type="button" disabled={disabled} onClick={() => setEmptyCreated(false)} className="underline">
                {vi ? "Đặt lại trống" : "Reset empty"}
              </button>
            </>
          ) : (
            <>
              <div className="font-semibold">{vi ? "Chưa có dữ liệu" : "Nothing here yet"}</div>
              <button type="button" disabled={disabled} onClick={() => setEmptyCreated(true)} className="action !min-h-7 !py-1 text-[11px]">
                {vi ? "Tạo mục mẫu" : "Create sample"}
              </button>
            </>
          )}
        </div>
      );

    case "pagination":
      return (
        <div className="grid justify-items-center gap-1.5">
          <div className="paper flex items-center gap-1 !p-1 font-mono text-xs">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                disabled={disabled}
                aria-current={tabIdx === n - 1 ? "page" : undefined}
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
          <output className="font-mono text-[11px] opacity-80">
            {vi ? `Trang ${tabIdx + 1}/3` : `Page ${tabIdx + 1}/3`}
          </output>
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
          <span
            id={`tip-${uid}`}
            role="tooltip"
            className="rounded-sm bg-current px-2 py-0.5 text-[11px]"
            style={{ color: "var(--sheet)", visibility: tipOpen ? "visible" : "hidden" }}
          >
            {vi ? "Phím tắt ⌘K" : "Shortcut ⌘K"}
          </span>
          <button
            type="button"
            disabled={disabled}
            aria-describedby={`tip-${uid}`}
            onMouseEnter={() => setTipOpen(true)}
            onMouseLeave={() => setTipOpen(false)}
            onFocus={() => setTipOpen(true)}
            onBlur={() => setTipOpen(false)}
            onClick={() => setTipOpen((v) => !v)}
            className="paper !px-3 !py-1.5"
          >
            {vi ? "Chạm / Focus để xem gợi ý" : "Hover or focus trigger"}
          </button>
        </div>
      );

    case "kbd":
      return <kbd className="paper font-mono text-xs">Ctrl + K</kbd>;

    case "rating":
      return (
        <div className="paper flex items-center gap-2 !px-3 !py-1.5">
          <div className="flex gap-0.5" role="group" aria-label={vi ? "Đánh giá sao" : "Star rating"}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                disabled={disabled}
                aria-label={`${star}/5`}
                aria-pressed={star <= ratingVal}
                onClick={() => setRatingVal(star)}
                className="px-0.5 text-base leading-none"
                style={{ color: star <= ratingVal ? "var(--paint)" : "var(--rule)" }}
              >
                ★
              </button>
            ))}
          </div>
          <output className="font-mono text-xs">{ratingVal}/5</output>
        </div>
      );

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
        <div className="grid gap-1 text-center text-xs">
          <select
            aria-label={label}
            disabled={disabled}
            value={selectVal}
            onChange={(e) => setSelectVal(e.target.value)}
            className="paper !py-1.5 text-xs"
          >
            <option value="opt1">{vi ? "Tùy chọn 1 · Chuẩn" : "Option 1 · Standard"}</option>
            <option value="opt2">{vi ? "Tùy chọn 2 · Thu gọn" : "Option 2 · Compact"}</option>
          </select>
          <output className="opacity-75">
            {selectVal === "opt1" ? (vi ? "Đang chọn: Chuẩn" : "Selected: Standard") : vi ? "Đang chọn: Thu gọn" : "Selected: Compact"}
          </output>
        </div>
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
