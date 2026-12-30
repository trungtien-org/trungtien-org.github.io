import { useState, type CSSProperties } from "react";
import { getThemeActionAccent, getThemeSwatches } from "../lib/theme-swatches";
import type { ThemeEntry } from "../types/catalog";

export type WorkbenchTask = "actions" | "form" | "data" | "confirm";

export const WORKBENCH_TASKS: Array<{
  id: WorkbenchTask;
  vi: string;
  en: string;
  hintVi: string;
  hintEn: string;
}> = [
  {
    id: "actions",
    vi: "Lệnh & Trạng thái",
    en: "Actions & Status",
    hintVi: "Thử nút bấm, thanh trạng thái và điều khiển đặc trưng từng hệ.",
    hintEn: "Test primary actions, live readouts, and signature controls.",
  },
  {
    id: "form",
    vi: "Biểu mẫu & Chọn",
    en: "Form & Input",
    hintVi: "Nhập chữ, đổi tuỳ chọn và lưu cấu hình trong từng chất liệu.",
    hintEn: "Type values, switch options, and submit in each material language.",
  },
  {
    id: "data",
    vi: "Dữ liệu & Lịch",
    en: "Data & Index",
    hintVi: "Xem cách mỗi hệ tổ chức số liệu, chỉ số và bảng trạng thái.",
    hintEn: "Compare how each system structures metrics, tables, and schedules.",
  },
  {
    id: "confirm",
    vi: "Hộp thoại & Cảnh báo",
    en: "Dialog & Feedback",
    hintVi: "Thử luồng xác nhận, phản hồi trạng thái và khôi phục.",
    hintEn: "Try inline confirmation states, feedback banners, and reset.",
  },
];

const DARK_MATERIAL_THEMES = new Set([
  "dial-ui/avionics",
  "dial-ui/oscilloscope",
  "folio-ui/blueprint",
  "inkwell-ui/chalk",
  "prism-ui/obsidian",
  "forma-ui/tui",
]);

export function isDarkMaterialTheme(themeId: string): boolean {
  return DARK_MATERIAL_THEMES.has(themeId);
}

export const WORLD_CRAFT_META: Record<
  string,
  { materialVi: string; materialEn: string; fitVi: string; fitEn: string }
> = {
  "nibble-ui": {
    materialVi: "Pixel · 5 kỷ nguyên",
    materialEn: "Pixel · 5 eras",
    fitVi: "Game, công cụ tương tác, bảng điểm",
    fitEn: "Games, playful tools, scoreboards",
  },
  "dial-ui": {
    materialVi: "Phần cứng · Rams & Field",
    materialEn: "Hardware · Rams & Field",
    fitVi: "Âm thanh, AI console, đo lường IoT",
    fitEn: "Audio, AI consoles, IoT telemetry",
  },
  "folio-ui": {
    materialVi: "Giấy in · Risograph",
    materialEn: "Print · Risograph & Ink",
    fitVi: "Tạp chí, bài đọc dài, xuất bản",
    fitEn: "Magazines, essays, publishing",
  },
  "inkwell-ui": {
    materialVi: "Mực tay · Tranh Đông Hồ",
    materialEn: "Hand Ink · Đông Hồ",
    fitVi: "Giáo dục, sổ tay, kể chuyện di sản",
    fitEn: "EdTech, field notes, storytelling",
  },
  "prism-ui": {
    materialVi: "Quang học · Kính & Gốm",
    materialEn: "Optical · Glass & Ceramic",
    fitVi: "Sản phẩm SaaS, studio ảnh & sáng tạo",
    fitEn: "Flagship SaaS, photo & studio apps",
  },
  "forma-ui": {
    materialVi: "Lưới Thụy Sĩ · Bauhaus",
    materialEn: "Swiss Grid · Bauhaus",
    fitVi: "Vận hành mật độ cao, triển lãm, TUI",
    fitEn: "Dense ops, posters, keyboard TUI",
  },
  "gov-ui": {
    materialVi: "Hành chính · Đại học",
    materialEn: "Civic · University",
    fitVi: "Dịch vụ công, học vụ, quy trình rõ ràng",
    fitEn: "Public services, campus portals",
  },
};

function NibbleWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [hp, setHp] = useState(72);
  const [difficulty, setDifficulty] = useState(1);
  const [heroName, setHeroName] = useState("Minh");
  const [saved, setSaved] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const modes = vi ? ["Cơ bản", "Hiệp sĩ", "Khó"] : ["Story", "Knight", "Hard"];

  if (task === "form") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <div className="flex items-center justify-between border-b-2 border-current pb-2 text-xs font-semibold">
          <span>{vi ? "HỒ SƠ NGƯỜI CHƠI" : "PLAYER PROFILE"}</span>
          <span className="mono-num">LV.08</span>
        </div>
        <div className="grid gap-2">
          <label className="grid gap-1 text-xs font-semibold">
            <span>{vi ? "Tên nhân vật" : "Hero name"}</span>
            <input
              type="text"
              value={heroName}
              onChange={(e) => {
                setHeroName(e.target.value);
                setSaved(false);
              }}
              className="border-2 border-current bg-transparent px-2.5 py-1.5 text-sm font-medium"
            />
          </label>
          <div className="flex gap-1" role="group" aria-label={vi ? "Độ khó" : "Difficulty"}>
            {modes.map((m, i) => (
              <button
                key={m}
                type="button"
                aria-pressed={difficulty === i}
                onClick={() => {
                  setDifficulty(i);
                  setSaved(false);
                }}
                className="flex-1 border-2 border-current px-2 py-1 text-xs font-semibold"
                style={{
                  background: difficulty === i ? "var(--print)" : "transparent",
                  color: difficulty === i ? "var(--sheet)" : "var(--print)",
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs opacity-80">
            {saved
              ? vi
                ? `Đã lưu · ${heroName || "—"}`
                : `Saved · ${heroName || "—"}`
              : `${modes[difficulty]}`}
          </span>
          <button type="button" className="action" onClick={() => setSaved(true)}>
            {saved ? (vi ? "Đã lưu" : "Saved") : vi ? "Lưu ô nhớ" : "Save slot"}
          </button>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const items = [
      { name: vi ? "Khiên đồng" : "Bronze Shield", stat: "+14 DEF", qty: "×1" },
      { name: vi ? "Bình hồi lực" : "Tonic Flask", stat: "+30 HP", qty: "×4" },
      { name: vi ? "La bàn cổ" : "Old Compass", stat: "MAP", qty: "×1" },
    ];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between border-b-2 border-current pb-1.5 text-xs font-semibold">
          <span>{vi ? "TÚI ĐỒ · 3/8 Ô" : "INVENTORY · 3/8"}</span>
          <span className="mono-num">1,240 G</span>
        </div>
        <ul className="space-y-1.5 text-xs">
          {items.map((it) => (
            <li
              key={it.name}
              className="flex items-center justify-between gap-2 border border-current/40 px-2 py-1.5"
            >
              <span className="font-semibold">{it.name}</span>
              <span className="mono-num opacity-80">
                {it.stat} · {it.qty}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <div className="flex items-center justify-between border-b-2 border-current pb-1.5 text-xs font-semibold">
          <span>{vi ? "XÁC NHẬN LƯU MÀN" : "CHECKPOINT"}</span>
          <span className="mono-num">SLOT 02</span>
        </div>
        <p className="text-xs leading-relaxed">
          {confirmed
            ? vi
              ? "Đã ghi đè tiến trình tại Thành Cổ (01:24)."
              : "Progress overwritten at Old Citadel (01:24)."
            : vi
              ? "Ghi đè bản lưu cũ tại Thành Cổ? Không mất vật phẩm hiện có."
              : "Overwrite save at Old Citadel? Current gear stays intact."}
        </p>
        <div className="flex items-center justify-end gap-2">
          {confirmed ? (
            <button type="button" className="action" onClick={() => setConfirmed(false)}>
              {vi ? "Thử lại" : "Reset"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmed(false)}
                className="border-2 border-current px-3 py-1.5 text-xs font-semibold"
              >
                {vi ? "Để sau" : "Later"}
              </button>
              <button type="button" className="action" onClick={() => setConfirmed(true)}>
                {vi ? "Ghi đè" : "Overwrite"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="paper flex h-full flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2 border-b-2 border-current pb-2">
        <div className="flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
            <rect x="4" y="2" width="8" height="8" fill="var(--paint)" />
            <rect x="6" y="4" width="2" height="2" fill="var(--sheet)" />
            <rect x="10" y="4" width="2" height="2" fill="var(--sheet)" />
            <rect x="3" y="10" width="10" height="4" fill="var(--print)" />
          </svg>
          <span className="text-xs font-semibold">{vi ? "HIỆP SĨ PIXEL" : "PIXEL KNIGHT"}</span>
        </div>
        <span className="mono-num text-xs font-semibold">{hp}/100 HP</span>
      </div>
      <div className="space-y-2">
        <div
          className="grid grid-cols-10 gap-0.5 border-2 border-current p-0.5"
          aria-label={`HP ${hp}%`}
        >
          {Array.from({ length: 10 }, (_, idx) => (
            <span
              key={idx}
              className="h-3"
              style={{
                background: idx < Math.round(hp / 10) ? "var(--paint)" : "var(--rule)",
              }}
            />
          ))}
        </div>
        <div className="flex items-center justify-between text-xs opacity-80">
          <span>{vi ? "Nhiệm vụ: Cổng Phía Bắc" : "Quest: North Gate"}</span>
          <span className="mono-num">MP 48</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setHp((v) => Math.max(20, v - 16))}
          className="border-2 border-current px-2.5 py-1.5 text-xs font-semibold"
        >
          {vi ? "Đỡ đòn" : "Guard"}
        </button>
        <button
          type="button"
          className="action"
          onClick={() => setHp((v) => (v >= 100 ? 60 : Math.min(100, v + 14)))}
        >
          {hp >= 100 ? (vi ? "Đầy máu · Reset" : "Full · Reset") : vi ? "Hồi +14 HP" : "Heal +14"}
        </button>
      </div>
    </div>
  );
}

function DialWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [step, setStep] = useState(2);
  const [armed, setArmed] = useState(false);
  const [bus, setBus] = useState("CH-01");
  const [synced, setSynced] = useState(false);
  const gains = ["-12 dB", "-6 dB", "0 dB", "+3 dB", "+6 dB"];
  const angle = -120 + step * 60;

  if (task === "form") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <div className="flex items-center justify-between text-[11px] tracking-[0.08em] uppercase opacity-75">
          <span>MOD · INPUT ROUTING</span>
          <span className="font-mono">48 kHz</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="grid gap-1 text-xs">
            <span className="opacity-75">{vi ? "Kênh vào" : "Bus"}</span>
            <input
              type="text"
              value={bus}
              onChange={(e) => {
                setBus(e.target.value);
                setSynced(false);
              }}
              className="rounded-md border border-current/30 bg-transparent px-2.5 py-1.5 font-mono text-xs"
            />
          </label>
          <label className="grid gap-1 text-xs">
            <span className="opacity-75">{vi ? "Bộ lọc" : "Filter"}</span>
            <select
              defaultValue="lp"
              onChange={() => setSynced(false)}
              className="rounded-md border border-current/30 bg-transparent px-2 py-1.5 text-xs"
            >
              <option value="lp">Low-pass 24</option>
              <option value="hp">High-pass 12</option>
            </select>
          </label>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs opacity-75">
            {synced ? (vi ? "Đã nạp cấu hình" : "Patch loaded") : `${bus} · Ready`}
          </span>
          <button type="button" className="action" onClick={() => setSynced(true)}>
            {synced ? (vi ? "Đã nạp" : "Loaded") : vi ? "Nạp kênh" : "Load"}
          </button>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const bars = [38, 62, 78, 54, 88, 72, 46, 65, 82, 40];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between font-mono text-[11px] opacity-75">
          <span>SPECTRUM · OUT L/R</span>
          <span>-2.4 dBFS</span>
        </div>
        <div className="flex h-20 items-end gap-1.5 rounded-md border border-current/15 p-2">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-xs"
              style={{
                height: `${h}%`,
                background: h > 80 ? "var(--paint)" : "color-mix(in oklch, var(--print) 65%, transparent)",
              }}
            />
          ))}
        </div>
        <div className="flex justify-between font-mono text-[11px] opacity-75">
          <span>60Hz</span>
          <span>1kHz</span>
          <span>12kHz</span>
        </div>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className="size-2.5 rounded-full"
            style={{ background: armed ? "var(--paint)" : "var(--rule)" }}
          />
          <span>{vi ? "Hiệu chỉnh bàn trộn" : "Calibrate bus"}</span>
        </div>
        <p className="text-xs leading-relaxed opacity-85">
          {armed
            ? vi
              ? "Đã khóa mức chuẩn 0 dB trên 4 kênh analog."
              : "0 dB reference locked across 4 analog channels."
            : vi
              ? "Đưa toàn bộ núm gain về mức 0 dB và đặt lại đường gửi tín hiệu?"
              : "Reset all gain dials to 0 dB and clear send routes?"}
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="action"
            aria-pressed={armed}
            onClick={() => setArmed(!armed)}
          >
            {armed ? (vi ? "Đã chuẩn hóa" : "Calibrated") : vi ? "Chuẩn hóa 0 dB" : "Zero dials"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="paper flex h-full flex-col justify-between gap-3">
      <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.06em] uppercase opacity-75">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2 rounded-full"
            style={{ background: armed ? "var(--paint)" : "var(--rule)" }}
          />
          {armed ? "REC · LIVE" : "STANDBY"}
        </span>
        <span className="font-mono">{gains[step]}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % gains.length)}
          aria-label={vi ? `Xoay núm gain (${gains[step]})` : `Turn gain dial (${gains[step]})`}
          className="relative grid size-16 shrink-0 place-items-center rounded-full border border-current/35"
          style={{
            background: "color-mix(in oklch, var(--sheet) 82%, var(--print) 18%)",
            boxShadow: "inset 0 2px 3px oklch(1 0 0 / 0.35), 0 3px 6px oklch(0 0 0 / 0.16)",
          }}
        >
          <svg viewBox="0 0 64 64" className="size-16" aria-hidden="true">
            <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="3 5" />
            <g transform={`rotate(${angle} 32 32)`}>
              <line x1="32" y1="32" x2="32" y2="11" stroke="var(--paint)" strokeWidth="3" strokeLinecap="round" />
            </g>
            <circle cx="32" cy="32" r="3" fill="currentColor" />
          </svg>
        </button>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="grid grid-cols-8 gap-1" aria-hidden="true">
            {Array.from({ length: 8 }, (_, idx) => (
              <span
                key={idx}
                className="h-4 rounded-[2px]"
                style={{
                  background:
                    idx <= step + 2
                      ? idx >= 6
                        ? "var(--paint)"
                        : "color-mix(in oklch, var(--print) 75%, transparent)"
                      : "var(--rule)",
                }}
              />
            ))}
          </div>
          <p className="font-mono text-[11px] opacity-75">
            {vi ? "Nhấn núm để đổi mức gain" : "Click dial to step gain"}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs opacity-75">CH 01 · 48kHz</span>
        <button
          type="button"
          className="action"
          aria-pressed={armed}
          onClick={() => setArmed(!armed)}
        >
          {armed ? (vi ? "Đang ghi" : "Recording") : vi ? "Ghi âm" : "Record"}
        </button>
      </div>
    </div>
  );
}

function FolioWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [saved, setSaved] = useState(false);
  const [paper, setPaper] = useState("riso");
  const [note, setNote] = useState(vi ? "Chuyên đề giấy dó" : "Uncoated monograph");
  const [sent, setSent] = useState(false);

  if (task === "form") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <div className="folio-sans flex items-center justify-between border-b border-current/25 pb-1.5 text-[11px] tracking-[0.1em] uppercase opacity-75">
          <span>{vi ? "ĐẶT IN BẢN MẪU" : "PRINT PROOF"}</span>
          <span>No. 14</span>
        </div>
        <div className="grid gap-2">
          <label className="folio-sans grid gap-1 text-xs">
            <span className="opacity-75">{vi ? "Tên ấn phẩm" : "Edition title"}</span>
            <input
              type="text"
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setSent(false);
              }}
              className="border-b border-current/50 bg-transparent py-1 font-serif text-sm"
            />
          </label>
          <div className="folio-sans flex gap-2 text-xs">
            {[
              { id: "riso", label: "Risograph" },
              { id: "news", label: "Broadsheet" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={paper === p.id}
                onClick={() => setPaper(p.id)}
                className="border border-current/40 px-2.5 py-1"
                style={{
                  background: paper === p.id ? "var(--print)" : "transparent",
                  color: paper === p.id ? "var(--sheet)" : "var(--print)",
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="folio-sans flex items-center justify-between">
          <span className="text-xs opacity-75">
            {sent ? (vi ? "Đã xếp bản in thử" : "Proof queued") : `${paper === "riso" ? "170 gsm" : "90 gsm"}`}
          </span>
          <button type="button" className="action" onClick={() => setSent(true)}>
            {sent ? (vi ? "Đã xếp in" : "Queued") : vi ? "In thử" : "Queue proof"}
          </button>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const toc = [
      { p: "04", title: vi ? "Nhịp chữ và khoảng trắng" : "Type rhythm & margin" },
      { p: "18", title: vi ? "In hai màu trên giấy xốp" : "Duotone on uncoated stock" },
      { p: "31", title: vi ? "Chú thích lề trang sách" : "Margin notes in essays" },
    ];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2">
        <div className="folio-sans flex justify-between border-b border-current/30 pb-1.5 text-[11px] tracking-[0.1em] uppercase opacity-75">
          <span>{vi ? "MỤC LỤC SỐ 14" : "ISSUE 14 · INDEX"}</span>
          <span>2026</span>
        </div>
        <ul className="divide-y divide-current/15 text-sm">
          {toc.map((row) => (
            <li key={row.p} className="flex items-baseline justify-between gap-3 py-1.5">
              <span>{row.title}</span>
              <span className="folio-sans font-mono text-xs opacity-70">{row.p}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <p className="folio-sans text-[11px] tracking-[0.1em] uppercase opacity-75">
          {vi ? "BIÊN TẬP XUẤT BẢN" : "EDITORIAL APPROVAL"}
        </p>
        <p className="text-[15px] leading-snug">
          {saved
            ? vi
              ? "Bài viết đã chuyển sang trạng thái chờ lên khuôn in số 14."
              : "Article moved to press lock for Issue 14."
            : vi
              ? "Chốt bản thảo và khóa chú thích chân trang trước khi bình trang?"
              : "Lock manuscript and footnotes before print imposition?"}
        </p>
        <div className="folio-sans flex justify-end">
          <button
            type="button"
            className="action"
            aria-pressed={saved}
            onClick={() => setSaved(!saved)}
          >
            {saved ? (vi ? "Đã chốt bản" : "Locked") : vi ? "Chốt lên khuôn" : "Approve press"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="paper flex h-full flex-col justify-between gap-3">
      <div className="folio-sans flex items-center justify-between border-b border-current/25 pb-1.5 text-[11px] tracking-[0.1em] uppercase opacity-75">
        <span>{vi ? "SỐ 14 · CHUYÊN ĐỀ IN" : "ISSUE 14 · MONOGRAPH"}</span>
        <span>{vi ? "RISO · 2 MÀU" : "RISO · DUOTONE"}</span>
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[19px] leading-tight font-semibold">
            {vi ? "Chữ trên giấy không tráng phủ" : "Type on uncoated paper"}
          </p>
          <p className="folio-sans mt-1.5 text-xs opacity-75">
            {vi ? "Lan Anh · 6 phút đọc" : "Lan Anh · 6 min read"}
          </p>
        </div>
        <svg viewBox="0 0 44 44" className="size-11 shrink-0" aria-hidden="true">
          <circle cx="19" cy="22" r="13" fill="var(--paint)" fillOpacity="0.82" />
          <circle cx="27" cy="22" r="11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="20" y="15" width="9" height="14" fill="currentColor" fillOpacity="0.2" />
        </svg>
      </div>
      <div className="folio-sans flex items-center justify-between border-t border-current/20 pt-2.5">
        <span className="text-xs opacity-75">
          {saved ? (vi ? "Đã đánh dấu đọc" : "Bookmarked") : vi ? "Tr. 04–16" : "pp. 04–16"}
        </span>
        <button
          type="button"
          className="action"
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          {saved ? (vi ? "Đã lưu bài" : "Saved") : vi ? "Lưu bài đọc" : "Save essay"}
        </button>
      </div>
    </div>
  );
}

function InkwellWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [checks, setChecks] = useState([true, false]);
  const [title, setTitle] = useState(vi ? "Ký họa đầm sen" : "Lotus field sketch");
  const [stamped, setStamped] = useState(false);

  if (task === "form") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Tờ ký họa #07" : "Field sheet #07"}</span>
          <span className="opacity-70">{vi ? "Giấy dó" : "Dó paper"}</span>
        </div>
        <label className="grid gap-1 text-xs">
          <span className="opacity-75">{vi ? "Tiêu đề ghi chú" : "Sketch note"}</span>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setStamped(false);
            }}
            className="border-b-2 border-dashed border-current/45 bg-transparent py-1 text-sm font-medium"
          />
        </label>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs opacity-75">
            {stamped ? (vi ? "Đã đóng triện mộc" : "Seal stamped") : vi ? "Mực nho + son" : "Sumi + vermilion"}
          </span>
          <button type="button" className="action" onClick={() => setStamped(!stamped)}>
            {stamped ? (vi ? "Đã đóng triện" : "Stamped") : vi ? "Đóng triện" : "Stamp seal"}
          </button>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const pigments = [
      { name: vi ? "Đỏ sỏi son" : "Mineral vermilion", code: "DH-01", pct: 84 },
      { name: vi ? "Chàm lá" : "Indigo leaf", code: "DH-04", pct: 62 },
      { name: vi ? "Vàng hoa hòe" : "Pagoda yellow", code: "DH-07", pct: 48 },
    ];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Bảng màu khoáng" : "Mineral pigments"}</span>
          <span className="opacity-70">3 {vi ? "lọ" : "jars"}</span>
        </div>
        <div className="space-y-2 text-xs">
          {pigments.map((p) => (
            <div key={p.code} className="space-y-1">
              <div className="flex justify-between">
                <span>{p.name}</span>
                <span className="font-mono opacity-75">{p.pct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-current/15">
                <div className="h-full rounded-full" style={{ width: `${p.pct}%`, background: "var(--paint)" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <span className="text-xs font-semibold">{vi ? "Lưu bản khắc gỗ" : "Archive woodblock"}</span>
        <p className="text-xs leading-relaxed opacity-85">
          {stamped
            ? vi
              ? "Đã cất bản in thử vào sổ mẫu Đông Hồ."
              : "Proof saved into the Đông Hồ sample book."
            : vi
              ? "Đóng dấu hoàn tất và thêm tờ ký họa này vào tập mẫu?"
              : "Stamp complete and add this sketch sheet to the book?"}
        </p>
        <div className="flex justify-end">
          <button type="button" className="action" aria-pressed={stamped} onClick={() => setStamped(!stamped)}>
            {stamped ? (vi ? "Đã lưu sổ" : "Archived") : vi ? "Lưu vào sổ" : "Add to book"}
          </button>
        </div>
      </div>
    );
  }

  const labels = vi ? ["Phác nét mực tàu", "Phủ lớp màu khoáng"] : ["Ink contour lines", "Mineral color wash"];
  return (
    <div className="paper flex h-full flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold opacity-75">{vi ? "Sổ ký họa thực địa" : "Field sketchbook"}</p>
          <p className="mt-0.5 text-[15px] font-semibold">{vi ? "Cành sen hồ Tây" : "West Lake lotus"}</p>
        </div>
        {/* Original botanical + woodblock stamp SVG */}
        <svg viewBox="0 0 46 46" className="size-11 shrink-0" aria-hidden="true">
          <path
            d="M23 38 C23 27 20 20 14 14 M23 38 C23 25 27 18 33 13"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M23 24 C17 19 17 11 23 7 C29 11 29 19 23 24 Z"
            fill="var(--paint)"
            fillOpacity="0.82"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <ellipse cx="14" cy="27" rx="7" ry="4" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.2" />
          <rect x="32" y="30" width="10" height="10" rx="2" fill="var(--paint)" />
          <path d="M35 35 H39 M37 33 V37" stroke="var(--sheet)" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="space-y-1.5">
        {labels.map((lbl, i) => (
          <button
            key={lbl}
            type="button"
            aria-pressed={checks[i]}
            onClick={() => setChecks(checks.map((v, k) => (k === i ? !v : v)))}
            className="flex w-full items-center gap-2 rounded-md border border-current/25 px-2.5 py-1.5 text-left text-xs font-medium"
          >
            <span
              className="grid size-4 shrink-0 place-items-center rounded-[4px] border border-current"
              style={{
                background: checks[i] ? "var(--paint)" : "transparent",
                color: "var(--sheet)",
              }}
            >
              {checks[i] ? "✓" : ""}
            </span>
            <span className={checks[i] ? "line-through opacity-70" : ""}>{lbl}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function PrismWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [finish, setFinish] = useState<"glass" | "ceramic" | "anodized">("glass");
  const [light, setLight] = useState(65);
  const [applied, setApplied] = useState(false);

  const finishes: Array<{ id: "glass" | "ceramic" | "anodized"; vi: string; en: string }> = [
    { id: "glass", vi: "Kính", en: "Glass" },
    { id: "ceramic", vi: "Gốm", en: "Ceramic" },
    { id: "anodized", vi: "Nhôm", en: "Metal" },
  ];

  const surfaceOpacity = finish === "glass" ? "76%" : finish === "ceramic" ? "96%" : "88%";

  if (task === "form") {
    return (
      <div
        className="paper flex h-full flex-col justify-between gap-3"
        style={{ background: `color-mix(in oklch, var(--sheet) ${surfaceOpacity}, transparent)` }}
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Cường độ ánh sáng" : "Light intensity"}</span>
          <span className="font-mono">{light}%</span>
        </div>
        <div className="space-y-2.5">
          <input
            type="range"
            min={20}
            max={100}
            value={light}
            aria-label={vi ? "Cường độ ánh sáng" : "Light intensity"}
            onChange={(e) => {
              setLight(Number(e.target.value));
              setApplied(false);
            }}
            className="w-full"
          />
          <div className="flex gap-1.5">
            {finishes.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={finish === f.id}
                onClick={() => setFinish(f.id)}
                className="flex-1 rounded-lg border border-current/25 px-2 py-1 text-xs font-medium"
                style={{
                  background: finish === f.id ? "var(--print)" : "transparent",
                  color: finish === f.id ? "var(--sheet)" : "var(--print)",
                }}
              >
                {vi ? f.vi : f.en}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs opacity-75">{applied ? (vi ? "Đã áp vật liệu" : "Applied") : "IOR 1.48"}</span>
          <button type="button" className="action" onClick={() => setApplied(true)}>
            {applied ? (vi ? "Đã áp dụng" : "Applied") : vi ? "Áp dụng" : "Apply"}
          </button>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const specs = [
      { k: vi ? "Chiết suất" : "Refraction", v: "1.48 IOR" },
      { k: vi ? "Độ mờ nền" : "Diffusion", v: "16 px" },
      { k: vi ? "Viền sáng" : "Specular edge", v: "1 px top" },
    ];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2">
        <span className="text-xs font-semibold">{vi ? "Thông số vật liệu" : "Material inspector"}</span>
        <dl className="divide-y divide-current/15 text-xs">
          {specs.map((s) => (
            <div key={s.k} className="flex justify-between py-2">
              <dt className="opacity-75">{s.k}</dt>
              <dd className="font-mono font-medium">{s.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <span className="text-xs font-semibold">{vi ? "Giảm độ trong suốt" : "Reduce transparency"}</span>
        <p className="text-xs leading-relaxed opacity-85">
          {applied
            ? vi
              ? "Đã chuyển sang bề mặt gốm đục ổn định cho phần văn bản."
              : "Switched to stable opaque ceramic surfaces for body text."
            : vi
              ? "Bật chế độ bề mặt đục cho tài liệu khi hệ điều hành giảm trong suốt?"
              : "Use opaque surfaces when reduced transparency is enabled?"}
        </p>
        <div className="flex justify-end">
          <button type="button" className="action" aria-pressed={applied} onClick={() => setApplied(!applied)}>
            {applied ? (vi ? "Đang bật gốm đục" : "Opaque on") : vi ? "Bật gốm đục" : "Use ceramic"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col justify-between gap-3">
      {/* Subtle geometric optical prism backdrop (neutral, no neon purple slop) */}
      <svg
        viewBox="0 0 240 120"
        className="pointer-events-none absolute -top-2 -right-2 h-28 w-44 opacity-25"
        aria-hidden="true"
      >
        <polygon points="150,8 228,110 72,110" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <polygon points="150,24 206,102 94,102" fill="var(--paint)" fillOpacity="0.22" />
        <line x1="18" y1="62" x2="150" y2="62" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      </svg>
      <div
        className="paper relative z-10 flex h-full flex-col justify-between gap-3"
        style={{
          background: `color-mix(in oklch, var(--sheet) ${surfaceOpacity}, transparent)`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold">
            {vi ? "Bề mặt quang học" : "Optical surface"}
          </span>
          <span className="rounded-full border border-current/20 px-2 py-0.5 font-mono text-[11px]">
            {finish}
          </span>
        </div>
        <div className="flex gap-1.5" role="group" aria-label={vi ? "Chọn chất liệu" : "Material finish"}>
          {finishes.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={finish === f.id}
              onClick={() => setFinish(f.id)}
              className="flex-1 rounded-lg border border-current/25 px-2 py-1.5 text-xs font-medium"
              style={{
                background: finish === f.id ? "var(--print)" : "transparent",
                color: finish === f.id ? "var(--sheet)" : "var(--print)",
              }}
            >
              {vi ? f.vi : f.en}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs opacity-75">
            {finish === "glass"
              ? vi
                ? "Phản chiếu mép trên"
                : "Top specular edge"
              : finish === "ceramic"
                ? vi
                  ? "Men mờ tương phản cao"
                  : "High-contrast matte"
                : vi
                  ? "Nhôm phay xước mảnh"
                  : "Fine brushed alloy"}
          </span>
          <button type="button" className="action" aria-pressed={applied} onClick={() => setApplied(!applied)}>
            {applied ? (vi ? "Đã chọn" : "Active") : vi ? "Áp dụng" : "Apply"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FormaWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [cols, setCols] = useState(12);
  const [density, setDensity] = useState<"swiss" | "tui">("swiss");
  const [published, setPublished] = useState(false);

  if (task === "form") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3 p-0 overflow-hidden">
        <div className="grid grid-cols-[1fr_auto] border-b border-current">
          <span className="px-3 py-2 font-mono text-xs font-semibold">GRID SPEC · 01</span>
          <span className="border-l border-current px-3 py-2 font-mono text-xs">{cols} COL</span>
        </div>
        <div className="grid grid-cols-2 gap-3 px-3">
          <label className="grid gap-1 text-xs">
            <span className="font-mono uppercase opacity-75">{vi ? "Số cột" : "Columns"}</span>
            <select
              value={cols}
              onChange={(e) => setCols(Number(e.target.value))}
              className="border border-current bg-transparent px-2 py-1 font-mono text-xs"
            >
              <option value={8}>08</option>
              <option value={12}>12</option>
              <option value={16}>16</option>
            </select>
          </label>
          <div className="grid gap-1 text-xs">
            <span className="font-mono uppercase opacity-75">{vi ? "Chế độ" : "Mode"}</span>
            <button
              type="button"
              onClick={() => setDensity(density === "swiss" ? "tui" : "swiss")}
              className="border border-current px-2 py-1 font-mono text-xs uppercase"
            >
              {density}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-current px-3 py-2">
          <span className="font-mono text-xs">GUTTER 16PX</span>
          <button type="button" className="action" onClick={() => setPublished(!published)}>
            {published ? (vi ? "Đã áp" : "Set") : vi ? "Áp lưới" : "Set grid"}
          </button>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const rows = [
      { id: "01", city: "ZÜRICH", state: "ON TIME" },
      { id: "02", city: "HÀ NỘI", state: "BOARDING" },
      { id: "03", city: "BASEL", state: "09:40" },
    ];
    return (
      <div className="paper flex h-full flex-col justify-between p-0 overflow-hidden">
        <div className="flex items-center justify-between border-b border-current px-3 py-1.5 font-mono text-[11px] font-semibold">
          <span>SCHEDULE · SPLIT</span>
          <span>UTC+7</span>
        </div>
        <div className="divide-y divide-current/30 font-mono text-xs">
          {rows.map((r) => (
            <div key={r.id} className="grid grid-cols-[28px_1fr_auto] items-center px-3 py-2">
              <span className="opacity-65">{r.id}</span>
              <span className="font-semibold">{r.city}</span>
              <span
                className="px-1.5 py-0.5 text-[11px]"
                style={{
                  background: r.id === "02" ? "var(--paint)" : "var(--rule)",
                  color: r.id === "02" ? "var(--sheet)" : "var(--print)",
                }}
              >
                {r.state}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3">
        <div className="flex items-center gap-2 border-b border-current pb-1.5 font-mono text-xs font-semibold">
          <span className="inline-block size-2.5" style={{ background: "var(--paint)" }} />
          <span>{vi ? "KHÓA BỐ CỤC TRIỂN LÃM" : "LOCK POSTER GRID"}</span>
        </div>
        <p className="text-xs leading-relaxed">
          {published
            ? vi
              ? "Đã xuất bản lưới 12 cột cho trang triển lãm."
              : "12-column exhibition grid published."
            : vi
              ? "Khóa tỷ lệ chữ và đường chia cột trước khi xuất bản?"
              : "Lock type scale and column rules before publishing?"}
        </p>
        <div className="flex justify-end">
          <button type="button" className="action" aria-pressed={published} onClick={() => setPublished(!published)}>
            {published ? (vi ? "Đã khóa" : "Locked") : vi ? "Xuất bản" : "Publish"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="paper grid h-full grid-cols-[10px_1fr] overflow-hidden p-0">
      <div style={{ background: "var(--paint)" }} aria-hidden="true" />
      <div className="flex flex-col justify-between gap-3 p-3">
        <div className="flex items-baseline justify-between border-b border-current pb-1.5">
          <span className="font-mono text-xs font-semibold">01 / FORMA</span>
          <button
            type="button"
            onClick={() => setDensity(density === "swiss" ? "tui" : "swiss")}
            className="border border-current px-2 py-0.5 font-mono text-[11px] uppercase"
          >
            {density === "swiss" ? "Swiss" : "TUI"}
          </button>
        </div>
        <div>
          <p className="text-[18px] leading-[1.12] font-semibold tracking-[-0.03em]">
            {density === "swiss"
              ? vi
                ? "Lưới chữ chính xác"
                : "Typographic precision"
              : "TERMINAL · 80×24"}
          </p>
          <p className="mt-1 font-mono text-[11px] opacity-75">
            {density === "swiss" ? "12 COL · 4:5 RATIO" : "KEYBOARD-FIRST OPS"}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-current pt-2.5">
          <span className="font-mono text-xs">{published ? "LIVE" : "DRAFT"}</span>
          <button type="button" className="action" aria-pressed={published} onClick={() => setPublished(!published)}>
            {published ? (vi ? "Đã xuất" : "Issued") : vi ? "Xuất bản" : "Issue"}
          </button>
        </div>
      </div>
    </div>
  );
}

function GovWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const slots = ["08:30", "09:30", "10:30"];
  const [slot, setSlot] = useState(0);
  const [booked, setBooked] = useState(false);
  const [proc, setProc] = useState(vi ? "Cấp bảng điểm học kỳ" : "Academic transcript");

  if (task === "form") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3 border-t-[3px]" style={{ borderTopColor: "var(--paint)" }}>
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Tra cứu thủ tục (mẫu)" : "Procedure lookup (sample)"}</span>
          <span className="font-mono text-[11px] opacity-70">AAA</span>
        </div>
        <label className="grid gap-1 text-xs">
          <span className="opacity-80">{vi ? "Tên thủ tục cần nộp" : "Procedure name"}</span>
          <input
            type="text"
            value={proc}
            onChange={(e) => {
              setProc(e.target.value);
              setBooked(false);
            }}
            className="rounded-[3px] border border-current/45 bg-transparent px-2.5 py-1.5 text-sm"
          />
        </label>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs opacity-80">
            {booked ? (vi ? "2 giấy tờ · 03 ngày" : "2 docs · 3 days") : vi ? "Dữ liệu minh họa" : "Sample data"}
          </span>
          <button type="button" className="action" onClick={() => setBooked(true)}>
            {booked ? (vi ? "Đã kiểm tra" : "Checked") : vi ? "Xem hồ sơ" : "Check"}
          </button>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const steps = vi
      ? [
          { n: "1", label: "Tiếp nhận trực tuyến", st: "Xong" },
          { n: "2", label: "Kiểm tra thành phần", st: "Đang xử lý" },
          { n: "3", label: "Trả kết quả tại quầy", st: "Chờ" },
        ]
      : [
          { n: "1", label: "Online submission", st: "Done" },
          { n: "2", label: "Document review", st: "Active" },
          { n: "3", label: "Counter pickup", st: "Next" },
        ];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2 border-t-[3px]" style={{ borderTopColor: "var(--paint)" }}>
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Tiến độ hồ sơ mẫu" : "Sample case progress"}</span>
          <span className="font-mono text-[11px] opacity-75">#HS-2026-04</span>
        </div>
        <ol className="space-y-1.5 text-xs">
          {steps.map((s) => (
            <li key={s.n} className="flex items-center justify-between gap-2 border-b border-current/15 pb-1.5 last:border-0 last:pb-0">
              <span>
                <strong className="mr-1.5 font-mono font-semibold">{s.n}.</strong>
                {s.label}
              </span>
              <span className="font-mono text-[11px] opacity-80">{s.st}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3 border-t-[3px]" style={{ borderTopColor: "var(--paint)" }}>
        <span className="text-xs font-semibold">{vi ? "Xác nhận lịch hẹn quầy mẫu" : "Confirm sample slot"}</span>
        <p className="text-xs leading-relaxed opacity-85">
          {booked
            ? vi
              ? `Đã giữ khung ${slots[slot]} (chỉ minh họa, không lưu dữ liệu cá nhân).`
              : `Reserved ${slots[slot]} (sample only, no personal data stored).`
            : vi
              ? "Xác nhận khung giờ 08:30 tại Quầy mẫu 02? Không yêu cầu nhập thông tin thật."
              : "Confirm 08:30 at Sample Desk 02? No real personal details required."}
        </p>
        <div className="flex justify-end">
          <button type="button" className="action" aria-pressed={booked} onClick={() => setBooked(!booked)}>
            {booked ? (vi ? "Đã đặt hẹn mẫu" : "Reserved") : vi ? "Xác nhận hẹn" : "Confirm slot"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="paper flex h-full flex-col justify-between gap-3 border-t-[3px]" style={{ borderTopColor: "var(--paint)" }}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold">{vi ? "Đặt lịch nộp hồ sơ (mẫu)" : "Book counter slot (sample)"}</span>
        <span className="font-mono text-[11px] opacity-75">{vi ? "Quầy 02" : "Desk 02"}</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={vi ? "Chọn khung giờ" : "Choose time slot"}>
        {slots.map((time, i) => (
          <button
            key={time}
            type="button"
            aria-pressed={slot === i}
            onClick={() => {
              setSlot(i);
              setBooked(false);
            }}
            className="rounded-[3px] border border-current/45 py-1.5 font-mono text-xs font-semibold"
            style={{
              background: slot === i ? "var(--print)" : "transparent",
              color: slot === i ? "var(--sheet)" : "var(--print)",
            }}
          >
            {time}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs opacity-80">
          {booked
            ? vi
              ? `Đã hẹn ${slots[slot]} · Mẫu`
              : `Booked ${slots[slot]} · Sample`
            : vi
              ? "Không thu dữ liệu cá nhân"
              : "No personal data collected"}
        </span>
        <button type="button" className="action" onClick={() => setBooked(true)}>
          {booked ? (vi ? "Đã giữ chỗ" : "Booked") : vi ? "Đặt lịch" : "Book"}
        </button>
      </div>
    </div>
  );
}

export function WorldSpecimen({
  theme,
  task,
  vi,
  mode,
}: {
  theme: ThemeEntry;
  task: WorkbenchTask;
  vi: boolean;
  mode?: string;
}) {
  const [canvas, surface, ink] = getThemeSwatches(theme.id);
  const accent = getThemeActionAccent(theme.id);
  const darkMaterial = isDarkMaterialTheme(theme.id);

  let content = null;
  switch (theme.lib) {
    case "nibble-ui":
      content = <NibbleWorld task={task} vi={vi} />;
      break;
    case "dial-ui":
      content = <DialWorld task={task} vi={vi} />;
      break;
    case "folio-ui":
      content = <FolioWorld task={task} vi={vi} />;
      break;
    case "inkwell-ui":
      content = <InkwellWorld task={task} vi={vi} />;
      break;
    case "prism-ui":
      content = <PrismWorld task={task} vi={vi} />;
      break;
    case "forma-ui":
      content = <FormaWorld task={task} vi={vi} />;
      break;
    case "gov-ui":
      content = <GovWorld task={task} vi={vi} />;
      break;
    default:
      content = <GovWorld task={task} vi={vi} />;
  }

  return (
    <div
      className={`specimen world-stage ${theme.lib}`}
      data-mode={mode}
      data-material-dark={darkMaterial ? "true" : undefined}
      style={
        {
          "--canvas": canvas,
          "--surface": surface,
          "--ink": ink,
          "--accent": accent,
        } as CSSProperties
      }
    >
      {content}
    </div>
  );
}
