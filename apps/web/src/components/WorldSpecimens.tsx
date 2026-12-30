import { useEffect, useState, type CSSProperties, type KeyboardEvent } from "react";
import { getThemeActionAccent, getThemeSwatches } from "../lib/theme-swatches";
import type { ThemeEntry } from "../types/catalog";

export type WorkbenchTask = "actions" | "form" | "data" | "confirm";

export const WORKBENCH_TASKS: Array<{
  id: WorkbenchTask;
  vi: string;
  en: string;
}> = [
  { id: "actions", vi: "Điều khiển", en: "Controls" },
  { id: "form", vi: "Biểu mẫu", en: "Forms" },
  { id: "data", vi: "Dữ liệu", en: "Data" },
  { id: "confirm", vi: "Xác nhận", en: "Confirm" },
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

/** Concise labels engineered never to clip or truncate with ellipsis. */
export const WORLD_CRAFT_META: Record<string, { fitVi: string; fitEn: string }> = {
  "nibble-ui": { fitVi: "Game & pixel", fitEn: "Games & pixel" },
  "dial-ui": { fitVi: "Âm thanh & phần cứng", fitEn: "Audio & hardware" },
  "folio-ui": { fitVi: "Tạp chí & in ấn", fitEn: "Editorial & print" },
  "inkwell-ui": { fitVi: "Ký họa & Đông Hồ", fitEn: "Sketch & Đông Hồ" },
  "prism-ui": { fitVi: "Kính & vật liệu", fitEn: "Optical materials" },
  "forma-ui": { fitVi: "Lưới Thụy Sĩ & TUI", fitEn: "Swiss grid & TUI" },
  "gov-ui": { fitVi: "Dịch vụ công & đại học", fitEn: "Civic & campus" },
};

function NibbleWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [hp, setHp] = useState(72);
  const [mp, setMp] = useState(48);
  const [difficulty, setDifficulty] = useState(1);
  const [heroName, setHeroName] = useState("Minh");
  const [formErr, setFormErr] = useState("");
  const [savedProfile, setSavedProfile] = useState<{ name: string; mode: string } | null>(null);
  const [flasks, setFlasks] = useState(4);
  const [selectedItem, setSelectedItem] = useState(0);
  const [confirmState, setConfirmState] = useState<"idle" | "confirmed" | "cancelled">("idle");
  const modes = vi ? ["Cơ bản", "Hiệp sĩ", "Khó"] : ["Story", "Knight", "Hard"];

  if (task === "form") {
    const handleSave = () => {
      const trimmed = heroName.trim();
      if (trimmed.length < 2) {
        setFormErr(vi ? "Cần ít nhất 2 ký tự." : "Enter at least 2 characters.");
        setSavedProfile(null);
        return;
      }
      setFormErr("");
      setSavedProfile({ name: trimmed, mode: modes[difficulty] });
    };
    const handleReset = () => {
      setHeroName("Minh");
      setDifficulty(1);
      setFormErr("");
      setSavedProfile(null);
    };
    return (
      <div className="paper flex h-full flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between border-b-2 border-current pb-1.5 text-xs font-semibold">
          <span>{vi ? "HỒ SƠ MẪU" : "SAMPLE PROFILE"}</span>
          <span className="mono-num" data-saved-hero={savedProfile ? `${savedProfile.name} · ${savedProfile.mode}` : ""}>
            {savedProfile ? `${savedProfile.name} · ${savedProfile.mode}` : "LV.08"}
          </span>
        </div>
        <div className="grid gap-2">
          <label className="grid gap-1 text-xs font-semibold">
            <span>{vi ? "Tên nhân vật" : "Hero name"}</span>
            <input
              type="text"
              value={heroName}
              aria-invalid={Boolean(formErr)}
              onChange={(e) => {
                setHeroName(e.target.value);
                setFormErr("");
                setSavedProfile(null);
              }}
              className="border-2 border-current bg-transparent px-2.5 py-1 text-sm font-medium"
            />
          </label>
          {formErr && (
            <p role="alert" className="text-xs font-semibold" style={{ color: "var(--paint)" }}>
              ! {formErr}
            </p>
          )}
          <div className="flex gap-1" role="group" aria-label={vi ? "Độ khó" : "Difficulty"}>
            {modes.map((m, i) => (
              <button
                key={m}
                type="button"
                aria-pressed={difficulty === i}
                onClick={() => {
                  setDifficulty(i);
                  setSavedProfile(null);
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <output className="text-xs opacity-85">
            {savedProfile
              ? vi
                ? `Đã lưu: ${savedProfile.name} · ${savedProfile.mode}`
                : `Saved: ${savedProfile.name} · ${savedProfile.mode}`
              : modes[difficulty]}
          </output>
          <div className="flex items-center gap-1.5">
            {(savedProfile || formErr || heroName !== "Minh" || difficulty !== 1) && (
              <button
                type="button"
                onClick={handleReset}
                className="border-2 border-current px-2 py-1 text-xs font-semibold"
              >
                {vi ? "Đặt lại" : "Reset"}
              </button>
            )}
            <button type="button" className="action !min-h-8 !py-1" onClick={handleSave}>
              {savedProfile ? (vi ? "Đã lưu" : "Saved") : vi ? "Lưu ô nhớ" : "Save slot"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const items = [
      { name: vi ? "Khiên đồng" : "Bronze Shield", stat: "+14 DEF", qty: 1 },
      { name: vi ? "Bình hồi lực" : "Tonic Flask", stat: "+30 HP", qty: flasks },
      { name: vi ? "La bàn cổ" : "Old Compass", stat: "MAP", qty: 1 },
    ];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2">
        <div className="flex items-center justify-between border-b-2 border-current pb-1.5 text-xs font-semibold">
          <span>{vi ? "TÚI ĐỒ MẪU" : "SAMPLE INVENTORY"}</span>
          <output className="mono-num">
            {items[selectedItem].name} ×{items[selectedItem].qty}
          </output>
        </div>
        <div className="space-y-1 text-xs" role="listbox" aria-label={vi ? "Vật phẩm mẫu" : "Sample gear"}>
          {items.map((it, idx) => (
            <button
              key={it.name}
              type="button"
              role="option"
              aria-selected={selectedItem === idx}
              onClick={() => setSelectedItem(idx)}
              className="flex w-full items-center justify-between gap-2 border px-2 py-1 text-left"
              style={{
                borderColor: selectedItem === idx ? "var(--print)" : "var(--rule)",
                background: selectedItem === idx ? "var(--rule)" : "transparent",
              }}
            >
              <span className="font-semibold">{it.name}</span>
              <span className="mono-num opacity-85" data-item-qty={it.qty}>
                {it.stat} · ×{it.qty}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={flasks === 0}
            onClick={() => {
              setSelectedItem(1);
              setFlasks((f) => Math.max(0, f - 1));
            }}
            className="action !min-h-8 !py-1 text-xs"
          >
            {vi ? "Dùng 1 bình" : "Use 1 flask"}
          </button>
          {flasks !== 4 && (
            <button
              type="button"
              onClick={() => setFlasks(4)}
              className="border-2 border-current px-2 py-1 text-xs font-semibold"
            >
              {vi ? "Nạp lại" : "Refill"}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3" data-confirm-state={confirmState}>
        <div className="flex items-center justify-between border-b-2 border-current pb-1.5 text-xs font-semibold">
          <span>{vi ? "XÁC NHẬN LƯU MÀN" : "CHECKPOINT"}</span>
          <span className="mono-num">
            {confirmState === "confirmed" ? "SAVED" : confirmState === "cancelled" ? "KEPT" : "SLOT 02"}
          </span>
        </div>
        <output className="block text-xs leading-relaxed">
          {confirmState === "confirmed"
            ? vi
              ? "Đã ghi đè tiến trình mẫu tại Thành Cổ."
              : "Sample progress overwritten at Old Citadel."
            : confirmState === "cancelled"
              ? vi
                ? "Đã hủy thao tác — bản lưu cũ tại Thành Cổ giữ nguyên."
                : "Cancelled — previous Citadel save remains intact."
              : vi
                ? "Ghi đè bản lưu cũ tại Thành Cổ? Vật phẩm hiện tại không bị mất."
                : "Overwrite save at Old Citadel? Current gear stays intact."}
        </output>
        <div className="flex items-center justify-end gap-2">
          {confirmState !== "idle" ? (
            <button type="button" className="action !min-h-8 !py-1" onClick={() => setConfirmState("idle")}>
              {vi ? "Đặt lại" : "Reset"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmState("cancelled")}
                className="border-2 border-current px-3 py-1 text-xs font-semibold"
              >
                {vi ? "Hủy" : "Cancel"}
              </button>
              <button type="button" className="action !min-h-8 !py-1" onClick={() => setConfirmState("confirmed")}>
                {vi ? "Ghi đè" : "Overwrite"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const filledBlocks = Math.round(hp / 10);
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
        <output className="mono-num text-xs font-semibold">{hp}/100 HP</output>
      </div>
      <div className="space-y-2">
        <div className="grid grid-cols-10 gap-0.5 border-2 border-current p-0.5" aria-label={`HP ${hp}%`}>
          {Array.from({ length: 10 }, (_, idx) => {
            const filled = idx < filledBlocks;
            return (
              <span
                key={idx}
                data-hp-block={filled ? "filled" : "empty"}
                className="h-3"
                style={{
                  background: filled ? "var(--paint)" : "var(--rule)",
                }}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between text-xs opacity-80">
          <span>{vi ? "Nhiệm vụ: Cổng Phía Bắc" : "Quest: North Gate"}</span>
          <span className="mono-num">MP {mp}</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setHp((v) => Math.max(20, v - 16));
              setMp((m) => Math.min(60, m + 6));
            }}
            className="border-2 border-current px-2.5 py-1.5 text-xs font-semibold"
          >
            {vi ? "Đỡ đòn" : "Guard"}
          </button>
          {(hp !== 72 || mp !== 48) && (
            <button
              type="button"
              onClick={() => {
                setHp(72);
                setMp(48);
              }}
              className="border-2 border-current px-2 py-1.5 text-xs font-semibold"
            >
              {vi ? "Đặt lại" : "Reset"}
            </button>
          )}
        </div>
        <button
          type="button"
          className="action"
          disabled={hp >= 100}
          onClick={() => {
            setHp((v) => Math.min(100, v + 14));
            setMp((m) => Math.max(0, m - 8));
          }}
        >
          {vi ? "Hồi +14 HP" : "Heal +14"}
        </button>
      </div>
    </div>
  );
}

function DialWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [step, setStep] = useState(2);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(0);
  const [bus, setBus] = useState("CH-01");
  const [filterType, setFilterType] = useState<"lp" | "hp">("lp");
  const [busErr, setBusErr] = useState("");
  const [synced, setSynced] = useState<string | null>(null);
  const [eqMode, setEqMode] = useState<"flat" | "lowcut" | "boost">("flat");
  const [calState, setCalState] = useState<"idle" | "done" | "cancelled">("idle");

  // Silent visual pulse clock — strictly starts only after user click, stops cleanly on stop/unmount.
  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      setBeat((b) => (b + 1) % 4);
    }, 450);
    return () => window.clearInterval(id);
  }, [running]);

  const gains = ["-12 dB", "-6 dB", "0 dB", "+3 dB", "+6 dB"];
  const angle = -120 + step * 60;

  const onDialKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      setStep((s) => Math.min(gains.length - 1, s + 1));
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      setStep((s) => Math.max(0, s - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setStep(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setStep(gains.length - 1);
    }
  };

  if (task === "form") {
    const handleApply = () => {
      if (!bus.trim()) {
        setBusErr(vi ? "Nhập tên kênh (vd CH-01)." : "Enter a bus name (e.g. CH-01).");
        setSynced(null);
        return;
      }
      setBusErr("");
      setSynced(`${bus.trim()} · ${filterType === "lp" ? "LP 24dB" : "HP 12dB"}`);
    };
    return (
      <div className="paper flex h-full flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-[11px] tracking-[0.08em] uppercase opacity-75">
          <span>MOD · INPUT ROUTING</span>
          <span className="font-mono normal-case">{filterType === "lp" ? "LP 24 dB" : "HP 12 dB"}</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="grid gap-1 text-xs">
            <span className="opacity-75">{vi ? "Kênh vào" : "Bus"}</span>
            <input
              type="text"
              value={bus}
              aria-invalid={Boolean(busErr)}
              onChange={(e) => {
                setBus(e.target.value);
                setBusErr("");
                setSynced(null);
              }}
              className="rounded-md border border-current/30 bg-transparent px-2 py-1 font-mono text-xs"
            />
          </label>
          <label className="grid gap-1 text-xs">
            <span className="opacity-75">{vi ? "Bộ lọc" : "Filter"}</span>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value as "lp" | "hp");
                setSynced(null);
              }}
              className="rounded-md border border-current/30 bg-transparent px-2 py-1 text-xs"
            >
              <option value="lp">Low-pass 24</option>
              <option value="hp">High-pass 12</option>
            </select>
          </label>
        </div>
        {busErr && (
          <p role="alert" className="text-xs font-medium" style={{ color: "var(--paint)" }}>
            {busErr}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <output className="font-mono text-xs opacity-80">
            {synced ? `${vi ? "Đã nạp" : "Loaded"}: ${synced}` : `${bus || "—"} · ${vi ? "Chờ nạp" : "Ready"}`}
          </output>
          <div className="flex items-center gap-1.5">
            {(synced || bus !== "CH-01" || filterType !== "lp") && (
              <button
                type="button"
                onClick={() => {
                  setBus("CH-01");
                  setFilterType("lp");
                  setBusErr("");
                  setSynced(null);
                }}
                className="rounded-full border border-current/30 px-2.5 py-1 text-xs"
              >
                {vi ? "Đặt lại" : "Reset"}
              </button>
            )}
            <button type="button" className="action !min-h-8 !py-1" onClick={handleApply}>
              {synced ? (vi ? "Đã nạp" : "Loaded") : vi ? "Nạp kênh" : "Load"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const curves = {
      flat: { db: "-2.4 dBFS", bars: [42, 62, 76, 56, 84, 70, 50, 64, 78, 44] },
      lowcut: { db: "-4.1 dBFS", bars: [14, 22, 40, 54, 78, 72, 58, 66, 74, 48] },
      boost: { db: "-0.8 dBFS", bars: [58, 74, 86, 68, 94, 84, 68, 82, 92, 62] },
    };
    const active = curves[eqMode];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2">
        <div className="flex items-center justify-between font-mono text-[11px] opacity-80">
          <span>SPECTRUM · {eqMode.toUpperCase()}</span>
          <output>{active.db}</output>
        </div>
        <div className="flex h-16 items-end gap-1.5 rounded-md border border-current/15 p-2">
          {active.bars.map((h, i) => (
            <div
              key={i}
              data-bar-height={h}
              className="flex-1 rounded-t-xs"
              style={{
                height: `${h}%`,
                background: h > 80 ? "var(--paint)" : "color-mix(in oklch, var(--print) 65%, transparent)",
              }}
            />
          ))}
        </div>
        <div className="flex items-center justify-between gap-1" role="group" aria-label="EQ curve">
          {(["flat", "lowcut", "boost"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={eqMode === m}
              onClick={() => setEqMode(m)}
              className="flex-1 rounded-full border border-current/30 py-1 font-mono text-[11px] uppercase"
              style={{
                background: eqMode === m ? "var(--print)" : "transparent",
                color: eqMode === m ? "var(--sheet)" : "var(--print)",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3" data-cal-state={calState}>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className="size-2.5 rounded-full"
            style={{ background: calState === "done" ? "var(--paint)" : "var(--rule)" }}
          />
          <span>{vi ? "Hiệu chỉnh bàn trộn (mẫu)" : "Calibrate bus (demo)"}</span>
        </div>
        <output className="block text-xs leading-relaxed opacity-85">
          {calState === "done"
            ? vi
              ? "Đã đưa 4 kênh mẫu về 0 dB."
              : "Zeroed 4 sample channels to 0 dB."
            : calState === "cancelled"
              ? vi
                ? "Đã hủy — giữ nguyên mức gain cũ."
                : "Cancelled — previous gain settings kept."
              : vi
                ? "Đưa toàn bộ núm gain mẫu về 0 dB và xóa đường gửi?"
                : "Reset sample gain dials to 0 dB and clear send routes?"}
        </output>
        <div className="flex justify-end gap-2">
          {calState !== "idle" ? (
            <button type="button" className="action !min-h-8 !py-1" onClick={() => setCalState("idle")}>
              {vi ? "Đặt lại" : "Reset"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setCalState("cancelled")}
                className="rounded-full border border-current/30 px-3 py-1 text-xs"
              >
                {vi ? "Hủy" : "Cancel"}
              </button>
              <button type="button" className="action !min-h-8 !py-1" onClick={() => setCalState("done")}>
                {vi ? "Chuẩn hóa 0 dB" : "Zero dials"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="paper flex h-full flex-col justify-between gap-3">
      <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.06em] uppercase opacity-80">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2 rounded-full"
            style={{ background: running ? "var(--paint)" : "var(--rule)" }}
          />
          {running
            ? vi
              ? `NHỊP ${beat + 1}/4 · IM LẶNG`
              : `PULSE ${beat + 1}/4 · SILENT`
            : vi
              ? "ĐANG DỪNG · MÔ PHỎNG"
              : "STOPPED · SIMULATED"}
        </span>
        <output className="font-mono normal-case">{gains[step]}</output>
      </div>
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          role="slider"
          aria-valuemin={0}
          aria-valuemax={gains.length - 1}
          aria-valuenow={step}
          aria-valuetext={gains[step]}
          onKeyDown={onDialKeyDown}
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
            <g data-knob-angle={angle} transform={`rotate(${angle} 32 32)`}>
              <line x1="32" y1="32" x2="32" y2="11" stroke="var(--paint)" strokeWidth="3" strokeLinecap="round" />
            </g>
            <circle cx="32" cy="32" r="3" fill="currentColor" />
          </svg>
        </button>
        <div className="min-w-0 flex-1 space-y-2">
          {/* 4-step local visual pulse strip + gain level bar */}
          <div className="grid grid-cols-4 gap-1.5" aria-label={vi ? "4 bước nhịp mô phỏng" : "4-step pulse"}>
            {[0, 1, 2, 3].map((idx) => {
              const active = running && idx === beat;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setBeat(idx)}
                  data-pulse-step={idx + 1}
                  data-active={active ? "true" : "false"}
                  aria-label={`${vi ? "Bước" : "Step"} ${idx + 1}`}
                  className="h-4 rounded-[3px] border border-current/25"
                  style={{
                    background: active
                      ? "var(--paint)"
                      : idx === beat
                        ? "color-mix(in oklch, var(--print) 45%, transparent)"
                        : "var(--rule)",
                  }}
                />
              );
            })}
          </div>
          <p className="font-mono text-[11px] opacity-75">
            {vi ? "Nhấn hoặc ↑↓ chỉnh gain · nhịp không âm thanh" : "Click or ↑↓ gain · silent pulse"}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBeat((b) => (b + 1) % 4)}
            className="rounded-full border border-current/35 px-2.5 py-1 font-mono text-[11px]"
          >
            {vi ? "Bước +1" : "Step +1"}
          </button>
          {(step !== 2 || beat !== 0 || running) && (
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setStep(2);
                setBeat(0);
              }}
              className="rounded-full border border-current/35 px-2.5 py-1 font-mono text-[11px]"
            >
              {vi ? "Đặt lại" : "Reset"}
            </button>
          )}
        </div>
        <button
          type="button"
          className="action"
          aria-pressed={running}
          onClick={() => setRunning((r) => !r)}
        >
          {running ? (vi ? "Dừng nhịp" : "Stop pulse") : vi ? "Chạy nhịp" : "Run pulse"}
        </button>
      </div>
    </div>
  );
}

function FolioWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [saved, setSaved] = useState(false);
  const [largeType, setLargeType] = useState(false);
  const [paper, setPaper] = useState<"riso" | "news">("riso");
  const [note, setNote] = useState(vi ? "Chuyên đề giấy dó" : "Uncoated monograph");
  const [noteErr, setNoteErr] = useState("");
  const [queued, setQueued] = useState<string | null>(null);
  const [articleIdx, setArticleIdx] = useState(0);
  const [pressState, setPressState] = useState<"idle" | "locked" | "cancelled">("idle");

  if (task === "form") {
    const handleQueue = () => {
      if (note.trim().length < 3) {
        setNoteErr(vi ? "Nhập tiêu đề ấn phẩm (≥ 3 ký tự)." : "Enter a title (≥ 3 chars).");
        setQueued(null);
        return;
      }
      setNoteErr("");
      setQueued(`${note.trim()} · ${paper === "riso" ? "170 gsm" : "90 gsm"}`);
    };
    return (
      <div className="paper flex h-full flex-col justify-between gap-2.5" data-paper={paper}>
        <div className="folio-sans flex items-center justify-between border-b border-current/25 pb-1.5 text-[11px] tracking-[0.1em] uppercase opacity-75">
          <span>{vi ? "IN THỬ MẪU" : "SAMPLE PROOF"}</span>
          <span>{paper === "riso" ? "170 GSM" : "90 GSM"}</span>
        </div>
        <div className="grid gap-2">
          <label className="folio-sans grid gap-1 text-xs">
            <span className="opacity-75">{vi ? "Tên ấn phẩm" : "Edition title"}</span>
            <input
              type="text"
              value={note}
              aria-invalid={Boolean(noteErr)}
              onChange={(e) => {
                setNote(e.target.value);
                setNoteErr("");
                setQueued(null);
              }}
              className="border-b border-current/50 bg-transparent py-1 font-serif text-sm"
            />
          </label>
          {noteErr && (
            <p role="alert" className="folio-sans text-xs font-medium" style={{ color: "var(--paint)" }}>
              {noteErr}
            </p>
          )}
          <div className="folio-sans flex gap-2 text-xs">
            {(
              [
                { id: "riso", label: "Risograph · 170g" },
                { id: "news", label: "Broadsheet · 90g" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={paper === p.id}
                onClick={() => {
                  setPaper(p.id);
                  setQueued(null);
                }}
                className="border border-current/40 px-2 py-1"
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
        <div className="folio-sans flex flex-wrap items-center justify-between gap-2">
          <output className="text-xs opacity-85">
            {queued ? `${vi ? "Bản mẫu" : "Proof"}: ${queued}` : paper === "riso" ? "170 gsm" : "90 gsm"}
          </output>
          <div className="flex items-center gap-1.5">
            {(queued || paper !== "riso") && (
              <button
                type="button"
                onClick={() => {
                  setNote(vi ? "Chuyên đề giấy dó" : "Uncoated monograph");
                  setPaper("riso");
                  setQueued(null);
                }}
                className="border border-current/40 px-2 py-1 text-xs"
              >
                {vi ? "Đặt lại" : "Reset"}
              </button>
            )}
            <button type="button" className="action !min-h-8 !py-1" onClick={handleQueue}>
              {queued ? (vi ? "Đã xếp in" : "Queued") : vi ? "In thử" : "Queue proof"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const toc = [
      {
        p: "04",
        title: vi ? "Nhịp chữ và khoảng trắng" : "Type rhythm & margin",
        excerpt: vi ? "Tỷ lệ lề 2:3 giúp mắt nghỉ ở trang đôi." : "A 2:3 margin ratio lets double spreads breathe.",
      },
      {
        p: "18",
        title: vi ? "In hai màu trên giấy xốp" : "Duotone on uncoated stock",
        excerpt: vi ? "Chồng mực son và chàm tạo chiều sâu tự nhiên." : "Overprinting coral and indigo builds natural depth.",
      },
      {
        p: "31",
        title: vi ? "Chú thích lề trang sách" : "Margin notes in essays",
        excerpt: vi ? "Đặt chú thích ngang dòng dẫn, không nhảy cuối trang." : "Anchor notes beside the reference line.",
      },
    ];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2">
        <div className="folio-sans flex justify-between border-b border-current/30 pb-1 text-[11px] tracking-[0.1em] uppercase opacity-75">
          <span>{vi ? "MỤC LỤC SỐ 14" : "ISSUE 14 · INDEX"}</span>
          <span>{vi ? `Tr. ${toc[articleIdx].p}` : `p. ${toc[articleIdx].p}`}</span>
        </div>
        <div className="divide-y divide-current/15 text-sm" role="listbox" aria-label="TOC">
          {toc.map((row, idx) => (
            <button
              key={row.p}
              type="button"
              role="option"
              aria-selected={articleIdx === idx}
              onClick={() => setArticleIdx(idx)}
              className="flex w-full items-baseline justify-between gap-3 py-1 text-left"
              style={{ fontWeight: articleIdx === idx ? 600 : 400 }}
            >
              <span>{articleIdx === idx ? `→ ${row.title}` : row.title}</span>
              <span className="folio-sans font-mono text-xs opacity-70">{row.p}</span>
            </button>
          ))}
        </div>
        <output className="folio-sans block border-t border-current/20 pt-1.5 text-xs opacity-80">
          {toc[articleIdx].excerpt}
        </output>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3" data-press-state={pressState}>
        <p className="folio-sans text-[11px] tracking-[0.1em] uppercase opacity-75">
          {vi ? "BIÊN TẬP XUẤT BẢN" : "EDITORIAL APPROVAL"}
        </p>
        <output className="block text-[15px] leading-snug">
          {pressState === "locked"
            ? vi
              ? "Bài viết đã khóa khuôn mẫu cho Số 14."
              : "Article locked for Issue 14 proof."
            : pressState === "cancelled"
              ? vi
                ? "Đã trả về bản thảo — chú thích vẫn sửa được."
                : "Returned to draft — footnotes stay editable."
              : vi
                ? "Chốt bản thảo và khóa chú thích chân trang trước khi bình trang?"
                : "Lock manuscript and footnotes before print imposition?"}
        </output>
        <div className="folio-sans flex justify-end gap-2">
          {pressState !== "idle" ? (
            <button type="button" className="action !min-h-8 !py-1" onClick={() => setPressState("idle")}>
              {vi ? "Đặt lại" : "Reset"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPressState("cancelled")}
                className="border border-current/40 px-3 py-1 text-xs"
              >
                {vi ? "Sửa tiếp" : "Keep editing"}
              </button>
              <button type="button" className="action !min-h-8 !py-1" onClick={() => setPressState("locked")}>
                {vi ? "Chốt lên khuôn" : "Approve press"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="paper flex h-full flex-col justify-between gap-3" data-bookmarked={saved ? "true" : "false"}>
      <div className="folio-sans flex items-center justify-between border-b border-current/25 pb-1.5 text-[11px] tracking-[0.1em] uppercase opacity-75">
        <span>{vi ? "SỐ 14 · CHUYÊN ĐỀ IN" : "ISSUE 14 · MONOGRAPH"}</span>
        <button
          type="button"
          aria-pressed={largeType}
          onClick={() => setLargeType((v) => !v)}
          className="border border-current/40 px-1.5 py-0.5 text-[10px] font-semibold"
        >
          {largeType ? "A− 20px" : "A+ 17px"}
        </button>
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            data-headline-size={largeType ? "20" : "17"}
            style={{ fontSize: largeType ? "20px" : "17px" }}
            className="leading-tight font-semibold"
          >
            {vi ? "Chữ trên giấy không tráng phủ" : "Type on uncoated paper"}
          </p>
          <p className="folio-sans mt-1.5 text-xs opacity-75">
            {vi ? "Lan Anh · 6 phút đọc" : "Lan Anh · 6 min read"}
          </p>
        </div>
        <svg viewBox="0 0 44 44" className="size-11 shrink-0" aria-hidden="true">
          <circle cx="19" cy="22" r="13" fill="var(--paint)" fillOpacity="0.82" />
          <circle cx="27" cy="22" r="11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
          {saved && <path d="M31 4 H40 V20 L35.5 16 L31 20 Z" fill="var(--paint)" data-ribbon="true" />}
        </svg>
      </div>
      <div className="folio-sans flex items-center justify-between border-t border-current/20 pt-2.5">
        <output className="text-xs opacity-75">
          {saved ? (vi ? "Đã đánh dấu đọc" : "Bookmarked") : vi ? "Tr. 04–16" : "pp. 04–16"}
        </output>
        <button
          type="button"
          className="action"
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          {saved ? (vi ? "Bỏ đánh dấu" : "Remove mark") : vi ? "Đánh dấu bài" : "Bookmark"}
        </button>
      </div>
    </div>
  );
}

function InkwellWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [checks, setChecks] = useState([true, false]);
  const [title, setTitle] = useState(vi ? "Ký họa đầm sen" : "Lotus field sketch");
  const [titleErr, setTitleErr] = useState("");
  const [stamped, setStamped] = useState(false);
  const [pigmentLevels, setPigmentLevels] = useState([84, 62, 48]);
  const [archiveState, setArchiveState] = useState<"idle" | "archived" | "cancelled">("idle");

  if (task === "form") {
    const handleStamp = () => {
      if (title.trim().length < 2) {
        setTitleErr(vi ? "Cần tiêu đề tờ ký họa." : "Enter a sketch title.");
        setStamped(false);
        return;
      }
      setTitleErr("");
      setStamped(true);
    };
    return (
      <div className="paper flex h-full flex-col justify-between gap-2.5" data-seal={stamped ? "stamped" : "none"}>
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Tờ ký họa #07" : "Field sheet #07"}</span>
          {stamped ? (
            <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: "var(--paint)", color: "var(--sheet)" }}>
              {vi ? "TRIỆN MỘC" : "SEALED"}
            </span>
          ) : (
            <span className="opacity-70">{vi ? "Giấy dó" : "Dó paper"}</span>
          )}
        </div>
        <label className="grid gap-1 text-xs">
          <span className="opacity-75">{vi ? "Tiêu đề ghi chú" : "Sketch note"}</span>
          <input
            type="text"
            value={title}
            aria-invalid={Boolean(titleErr)}
            onChange={(e) => {
              setTitle(e.target.value);
              setTitleErr("");
              setStamped(false);
            }}
            className="border-b-2 border-dashed border-current/45 bg-transparent py-1 text-sm font-medium"
          />
        </label>
        {titleErr && (
          <p role="alert" className="text-xs font-medium" style={{ color: "var(--paint)" }}>
            {titleErr}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <output className="text-xs opacity-80">
            {stamped
              ? vi
                ? `Đã đóng triện · ${title.trim()}`
                : `Stamped · ${title.trim()}`
              : vi
                ? "Mực nho + son"
                : "Sumi + vermilion"}
          </output>
          <div className="flex items-center gap-1.5">
            {stamped && (
              <button
                type="button"
                onClick={() => {
                  setTitle(vi ? "Ký họa đầm sen" : "Lotus field sketch");
                  setStamped(false);
                }}
                className="rounded-md border border-current/35 px-2 py-1 text-xs"
              >
                {vi ? "Hoàn tác" : "Undo"}
              </button>
            )}
            <button type="button" className="action !min-h-8 !py-1" onClick={handleStamp}>
              {stamped ? (vi ? "Đã đóng triện" : "Stamped") : vi ? "Đóng triện" : "Stamp seal"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const pigments = [
      { name: vi ? "Đỏ sỏi son" : "Mineral vermilion", code: "DH-01" },
      { name: vi ? "Chàm lá" : "Indigo leaf", code: "DH-04" },
      { name: vi ? "Vàng hoa hòe" : "Pagoda yellow", code: "DH-07" },
    ];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Bảng màu khoáng" : "Mineral pigments"}</span>
          <button
            type="button"
            onClick={() => setPigmentLevels([84, 62, 48])}
            className="text-[11px] underline opacity-80"
          >
            {vi ? "Đặt lại" : "Reset"}
          </button>
        </div>
        <div className="space-y-1.5 text-xs">
          {pigments.map((p, i) => (
            <div key={p.code} className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span>{p.name}</span>
                <div className="flex items-center gap-1.5">
                  <output className="font-mono opacity-80">{pigmentLevels[i]}%</output>
                  <button
                    type="button"
                    aria-label={`${vi ? "Pha thêm" : "Mix more"} ${p.name}`}
                    onClick={() =>
                      setPigmentLevels((prev) =>
                        prev.map((val, idx) => (idx === i ? (val >= 100 ? 20 : Math.min(100, val + 12)) : val)),
                      )
                    }
                    className="rounded border border-current/35 px-1.5 py-0.5 font-mono text-[11px]"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-current/15">
                <div className="h-full rounded-full" style={{ width: `${pigmentLevels[i]}%`, background: "var(--paint)" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3" data-archive-state={archiveState}>
        <span className="text-xs font-semibold">{vi ? "Lưu bản khắc gỗ (mẫu)" : "Archive woodblock (demo)"}</span>
        <output className="block text-xs leading-relaxed opacity-85">
          {archiveState === "archived"
            ? vi
              ? "Đã cất bản in thử vào sổ mẫu cục bộ."
              : "Proof saved into the local sample book."
            : archiveState === "cancelled"
              ? vi
                ? "Đã hủy lưu — tờ ký họa vẫn đang mở."
                : "Cancelled — sheet remains open on desk."
              : vi
                ? "Đóng dấu hoàn tất và thêm tờ ký họa này vào tập mẫu?"
                : "Stamp complete and add this sketch sheet to the book?"}
        </output>
        <div className="flex justify-end gap-2">
          {archiveState !== "idle" ? (
            <button type="button" className="action !min-h-8 !py-1" onClick={() => setArchiveState("idle")}>
              {vi ? "Đặt lại" : "Reset"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setArchiveState("cancelled")}
                className="rounded-md border border-current/35 px-3 py-1 text-xs"
              >
                {vi ? "Để lại bàn" : "Keep open"}
              </button>
              <button type="button" className="action !min-h-8 !py-1" onClick={() => setArchiveState("archived")}>
                {vi ? "Lưu vào sổ" : "Add to book"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const labels = vi ? ["Phác nét mực tàu", "Phủ lớp màu khoáng"] : ["Ink contour lines", "Mineral color wash"];
  const doneCount = checks.filter(Boolean).length;
  return (
    <div className="paper flex h-full flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold opacity-75">
            {vi ? "Sổ ký họa thực địa" : "Field sketchbook"} · {doneCount}/2
          </p>
          <p className="mt-0.5 text-[15px] font-semibold">{vi ? "Cành sen hồ Tây" : "West Lake lotus"}</p>
        </div>
        <svg viewBox="0 0 46 46" className="size-11 shrink-0" aria-hidden="true">
          <path
            d="M23 38 C23 27 20 20 14 14 M23 38 C23 25 27 18 33 13"
            fill="none"
            stroke="currentColor"
            strokeWidth={checks[0] ? "1.9" : "1.1"}
            strokeLinecap="round"
          />
          <path
            data-lotus-fill={checks[1] ? "0.95" : "0.35"}
            d="M23 24 C17 19 17 11 23 7 C29 11 29 19 23 24 Z"
            fill="var(--paint)"
            fillOpacity={checks[1] ? "0.95" : "0.35"}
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
  const [reducedState, setReducedState] = useState<"idle" | "opaque" | "cancelled">("idle");

  const finishes: Array<{
    id: "glass" | "ceramic" | "anodized";
    vi: string;
    en: string;
    ior: string;
    blur: string;
    edge: string;
  }> = [
    { id: "glass", vi: "Kính", en: "Glass", ior: "1.48 IOR", blur: "16 px", edge: "1 px specular" },
    { id: "ceramic", vi: "Gốm", en: "Ceramic", ior: "1.00 Matte", blur: "0 px", edge: "0.5 px hairline" },
    { id: "anodized", vi: "Nhôm", en: "Metal", ior: "2.15 Alloy", blur: "4 px", edge: "1 px brushed" },
  ];

  const activeFinish = finishes.find((f) => f.id === finish) ?? finishes[0];
  const surfaceOpacity = finish === "glass" ? "76%" : finish === "ceramic" ? "98%" : "88%";

  if (task === "form") {
    return (
      <div
        data-finish={finish}
        data-light={light}
        className="paper flex h-full flex-col justify-between gap-2.5"
        style={{
          background: `color-mix(in oklch, var(--sheet) ${surfaceOpacity}, transparent)`,
          boxShadow: `inset 0 ${Math.round(light / 35)}px 0 oklch(1 0 0 / ${(light / 150).toFixed(2)})`,
        }}
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Cường độ ánh sáng" : "Light intensity"}</span>
          <output className="font-mono">{light}%</output>
        </div>
        <div className="space-y-2">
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
                onClick={() => {
                  setFinish(f.id);
                  setApplied(false);
                }}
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <output className="text-xs opacity-80">
            {applied
              ? `${vi ? "Đã áp" : "Applied"} · ${activeFinish.ior} · ${light}%`
              : activeFinish.ior}
          </output>
          <div className="flex items-center gap-1.5">
            {(applied || light !== 65 || finish !== "glass") && (
              <button
                type="button"
                onClick={() => {
                  setFinish("glass");
                  setLight(65);
                  setApplied(false);
                }}
                className="rounded-lg border border-current/25 px-2 py-1 text-xs"
              >
                {vi ? "Đặt lại" : "Reset"}
              </button>
            )}
            <button type="button" className="action !min-h-8 !py-1" onClick={() => setApplied(true)}>
              {applied ? (vi ? "Đã áp dụng" : "Applied") : vi ? "Áp dụng" : "Apply"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (task === "data") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-2" data-finish={finish}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold">{vi ? "Thông số vật liệu" : "Material inspector"}</span>
          <div className="flex gap-1">
            {finishes.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={finish === f.id}
                onClick={() => setFinish(f.id)}
                className="rounded border border-current/25 px-1.5 py-0.5 text-[11px]"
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
        <dl className="divide-y divide-current/15 text-xs">
          <div className="flex justify-between py-1.5">
            <dt className="opacity-75">{vi ? "Chiết suất" : "Refraction"}</dt>
            <dd className="font-mono font-medium">{activeFinish.ior}</dd>
          </div>
          <div className="flex justify-between py-1.5">
            <dt className="opacity-75">{vi ? "Độ mờ nền" : "Diffusion"}</dt>
            <dd className="font-mono font-medium">{activeFinish.blur}</dd>
          </div>
          <div className="flex justify-between py-1.5">
            <dt className="opacity-75">{vi ? "Viền sáng" : "Specular edge"}</dt>
            <dd className="font-mono font-medium">{activeFinish.edge}</dd>
          </div>
        </dl>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3" data-reduced-state={reducedState}>
        <span className="text-xs font-semibold">{vi ? "Giảm độ trong suốt" : "Reduce transparency"}</span>
        <output className="block text-xs leading-relaxed opacity-85">
          {reducedState === "opaque"
            ? vi
              ? "Đã chuyển sang bề mặt gốm đục cho phần văn bản."
              : "Switched body surfaces to opaque ceramic."
            : reducedState === "cancelled"
              ? vi
                ? "Giữ nguyên kính quang học với độ mờ 16px."
                : "Kept optical glass with 16px diffusion."
              : vi
                ? "Bật chế độ bề mặt đục cho tài liệu khi hệ điều hành giảm trong suốt?"
                : "Use opaque surfaces when reduced transparency is enabled?"}
        </output>
        <div className="flex justify-end gap-2">
          {reducedState !== "idle" ? (
            <button type="button" className="action !min-h-8 !py-1" onClick={() => setReducedState("idle")}>
              {vi ? "Đặt lại" : "Reset"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setReducedState("cancelled")}
                className="rounded-lg border border-current/25 px-3 py-1 text-xs"
              >
                {vi ? "Giữ kính" : "Keep glass"}
              </button>
              <button type="button" className="action !min-h-8 !py-1" onClick={() => setReducedState("opaque")}>
                {vi ? "Bật gốm đục" : "Use ceramic"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col justify-between gap-3">
      <svg
        viewBox="0 0 240 120"
        className="pointer-events-none absolute -top-2 -right-2 h-28 w-44 opacity-30"
        aria-hidden="true"
      >
        <polygon points="150,8 228,110 72,110" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <polygon points="150,24 206,102 94,102" fill="var(--paint)" fillOpacity={finish === "ceramic" ? "0.1" : finish === "anodized" ? "0.2" : "0.3"} />
      </svg>
      <div
        data-finish={finish}
        className="paper relative z-10 flex h-full flex-col justify-between gap-3"
        style={{
          background: `color-mix(in oklch, var(--sheet) ${surfaceOpacity}, transparent)`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold">{vi ? "Bề mặt quang học" : "Optical surface"}</span>
          <output className="rounded-full border border-current/20 px-2 py-0.5 font-mono text-[11px]">
            {finish} · {activeFinish.ior}
          </output>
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
          <button
            type="button"
            className="action"
            onClick={() => {
              setFinish(finish === "glass" ? "ceramic" : finish === "ceramic" ? "anodized" : "glass");
            }}
          >
            {vi ? "Đổi lớp" : "Cycle"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FormaWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const [cols, setCols] = useState(12);
  const [density, setDensity] = useState<"swiss" | "tui">("swiss");
  const [headline, setHeadline] = useState(vi ? "Lưới chữ chính xác" : "Typographic precision");
  const [headErr, setHeadErr] = useState("");
  const [filterState, setFilterState] = useState<"all" | "boarding">("all");
  const [lockState, setLockState] = useState<"idle" | "locked" | "cancelled">("idle");

  if (task === "form") {
    const isModified =
      cols !== 12 ||
      density !== "swiss" ||
      headline !== (vi ? "Lưới chữ chính xác" : "Typographic precision");
    return (
      <div
        data-cols={cols}
        data-mode={density}
        className="paper flex h-full flex-col justify-between gap-2 overflow-hidden p-0"
      >
        <div className="grid grid-cols-[1fr_auto] border-b border-current">
          <span className="truncate px-3 py-1.5 font-mono text-xs font-semibold" data-live-poster-title>
            {headline.trim() || "—"}
          </span>
          <output className="border-l border-current px-2.5 py-1.5 font-mono text-xs">
            {cols} COL · {density.toUpperCase()}
          </output>
        </div>
        {/* Live visual column guide bar reflecting chosen column count */}
        <div className="grid gap-0.5 px-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} aria-hidden="true">
          {Array.from({ length: cols }, (_, i) => (
            <span key={i} data-grid-col className="h-1.5" style={{ background: i % 4 === 0 ? "var(--paint)" : "var(--rule)" }} />
          ))}
        </div>
        <div className="grid gap-2 px-3">
          <label className="grid gap-1 text-xs">
            <span className="font-mono uppercase opacity-75">{vi ? "Tiêu đề áp phích" : "Poster headline"}</span>
            <input
              type="text"
              value={headline}
              aria-invalid={Boolean(headErr)}
              onChange={(e) => {
                setHeadline(e.target.value);
                setHeadErr(e.target.value.trim() ? "" : vi ? "Tiêu đề không được trống." : "Headline required.");
              }}
              className="border border-current bg-transparent px-2 py-1 text-xs font-semibold"
            />
          </label>
          {headErr && (
            <p role="alert" className="text-xs font-semibold" style={{ color: "var(--paint)" }}>
              {headErr}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-current px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <select
              aria-label={vi ? "Số cột" : "Columns"}
              value={cols}
              onChange={(e) => setCols(Number(e.target.value))}
              className="border border-current bg-transparent px-2 py-1 font-mono text-xs"
            >
              <option value={8}>08 COL</option>
              <option value={12}>12 COL</option>
              <option value={16}>16 COL</option>
            </select>
            <button
              type="button"
              onClick={() => setDensity(density === "swiss" ? "tui" : "swiss")}
              className="border border-current px-2 py-1 font-mono text-xs uppercase"
            >
              {density}
            </button>
          </div>
          {isModified && (
            <button
              type="button"
              onClick={() => {
                setHeadline(vi ? "Lưới chữ chính xác" : "Typographic precision");
                setCols(12);
                setDensity("swiss");
                setHeadErr("");
              }}
              className="action !min-h-7 !px-2.5 !py-0.5 font-mono text-[11px]"
            >
              RESET
            </button>
          )}
        </div>
      </div>
    );
  }

  if (task === "data") {
    const allRows = [
      { id: "01", city: "ZÜRICH", state: "ON TIME", boarding: false },
      { id: "02", city: "HÀ NỘI", state: "BOARDING", boarding: true },
      { id: "03", city: "BASEL", state: "09:40", boarding: false },
    ];
    const rows = filterState === "boarding" ? allRows.filter((r) => r.boarding) : allRows;
    return (
      <div className="paper flex h-full flex-col justify-between overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-current px-3 py-1.5 font-mono text-[11px] font-semibold">
          <span>SCHEDULE ({rows.length})</span>
          <button
            type="button"
            onClick={() => setFilterState(filterState === "all" ? "boarding" : "all")}
            className="border border-current px-1.5 py-0.5 text-[10px] uppercase"
          >
            {filterState === "all" ? "ALL" : "BOARDING"}
          </button>
        </div>
        <div className="divide-y divide-current/30 font-mono text-xs">
          {rows.map((r) => (
            <div key={r.id} data-schedule-row className="grid grid-cols-[28px_1fr_auto] items-center px-3 py-2">
              <span className="opacity-65">{r.id}</span>
              <span className="font-semibold">{r.city}</span>
              <span
                className="px-1.5 py-0.5 text-[11px]"
                style={{
                  background: r.boarding ? "var(--paint)" : "var(--rule)",
                  color: r.boarding ? "var(--sheet)" : "var(--print)",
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
      <div className="paper flex h-full flex-col justify-between gap-3" data-lock-state={lockState}>
        <div className="flex items-center gap-2 border-b border-current pb-1.5 font-mono text-xs font-semibold">
          <span className="inline-block size-2.5" style={{ background: "var(--paint)" }} />
          <span>{vi ? "KHÓA BỐ CỤC TRIỂN LÃM" : "LOCK POSTER GRID"}</span>
        </div>
        <output className="block text-xs leading-relaxed">
          {lockState === "locked"
            ? vi
              ? `Đã khóa lưới ${cols} cột.`
              : `Locked ${cols}-column exhibition grid.`
            : lockState === "cancelled"
              ? vi
                ? "Đã hủy khóa — vẫn đổi được số cột và tiêu đề."
                : "Cancelled — columns and headline stay editable."
              : vi
                ? "Khóa tỷ lệ chữ và đường chia cột trước khi xuất bản?"
                : "Lock type scale and column rules before publishing?"}
        </output>
        <div className="flex justify-end gap-2">
          {lockState !== "idle" ? (
            <button type="button" className="action !min-h-8 !py-1" onClick={() => setLockState("idle")}>
              {vi ? "Đặt lại" : "Reset"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setLockState("cancelled")}
                className="border border-current px-3 py-1 font-mono text-xs"
              >
                {vi ? "Hủy" : "Cancel"}
              </button>
              <button type="button" className="action !min-h-8 !py-1" onClick={() => setLockState("locked")}>
                {vi ? "Xuất bản" : "Publish"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="paper grid h-full grid-cols-[10px_1fr] overflow-hidden p-0" data-mode={density}>
      <div style={{ background: "var(--paint)" }} aria-hidden="true" />
      <div className="flex flex-col justify-between gap-3 p-3">
        <div className="flex items-baseline justify-between border-b border-current pb-1.5">
          <span className="font-mono text-xs font-semibold">01 / FORMA</span>
          <span className="font-mono text-[11px]">{cols} COL</span>
        </div>
        <div>
          <p className={`text-[18px] leading-[1.12] font-semibold tracking-[-0.03em] ${density === "tui" ? "font-mono" : ""}`}>
            {density === "swiss" ? headline : "TERMINAL · 80×24"}
          </p>
          <p className="mt-1 font-mono text-[11px] opacity-75">
            {density === "swiss" ? "12 COL · 4:5 RATIO" : "KEYBOARD-FIRST OPS"}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-current pt-2.5">
          <button
            type="button"
            onClick={() => setCols((c) => (c === 12 ? 16 : c === 16 ? 8 : 12))}
            className="border border-current px-2 py-1 font-mono text-[11px]"
          >
            {vi ? "Đổi cột" : "Columns"}
          </button>
          <button
            type="button"
            className="action"
            aria-pressed={density === "tui"}
            onClick={() => setDensity(density === "swiss" ? "tui" : "swiss")}
          >
            {density === "swiss" ? "TUI" : "Swiss"}
          </button>
        </div>
      </div>
    </div>
  );
}

function GovWorld({ task, vi }: { task: WorkbenchTask; vi: boolean }) {
  const slots = ["08:30", "09:30", "10:30"];
  const [slot, setSlot] = useState(0);
  const [bookedSlot, setBookedSlot] = useState<string | null>(null);
  const [proc, setProc] = useState(vi ? "Cấp bảng điểm học kỳ" : "Academic transcript");
  const [procErr, setProcErr] = useState("");
  const [checkedProc, setCheckedProc] = useState<string | null>(null);
  const [caseStep, setCaseStep] = useState(1);
  const [confirmState, setConfirmState] = useState<"idle" | "booked" | "cancelled">("idle");

  if (task === "form") {
    const handleCheck = () => {
      if (proc.trim().length < 4) {
        setProcErr(vi ? "Nhập tên thủ tục tối thiểu 4 ký tự." : "Enter at least 4 characters.");
        setCheckedProc(null);
        return;
      }
      setProcErr("");
      setCheckedProc(proc.trim());
    };
    return (
      <div className="paper flex h-full flex-col justify-between gap-2.5 border-t-[3px]" style={{ borderTopColor: "var(--paint)" }}>
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Tra cứu thủ tục (mẫu)" : "Procedure lookup (sample)"}</span>
          <span className="font-mono text-[11px] opacity-70">DEMO</span>
        </div>
        <label className="grid gap-1 text-xs">
          <span className="opacity-80">{vi ? "Tên thủ tục mẫu" : "Sample procedure"}</span>
          <input
            type="text"
            value={proc}
            aria-invalid={Boolean(procErr)}
            onChange={(e) => {
              setProc(e.target.value);
              setProcErr("");
              setCheckedProc(null);
            }}
            className="rounded-[3px] border border-current/45 bg-transparent px-2.5 py-1 text-sm"
          />
        </label>
        {procErr && (
          <p role="alert" className="text-xs font-semibold" style={{ color: "var(--paint)" }}>
            {procErr}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <output className="text-xs opacity-85">
            {checkedProc
              ? vi
                ? `Mẫu: 2 giấy tờ · 03 ngày (${checkedProc})`
                : `Sample: 2 docs · 3 days (${checkedProc})`
              : vi
                ? "Dữ liệu mẫu cục bộ"
                : "Local sample data"}
          </output>
          <div className="flex items-center gap-1.5">
            {(checkedProc || procErr) && (
              <button
                type="button"
                onClick={() => {
                  setProc(vi ? "Cấp bảng điểm học kỳ" : "Academic transcript");
                  setProcErr("");
                  setCheckedProc(null);
                }}
                className="rounded-[3px] border border-current/40 px-2 py-1 text-xs"
              >
                {vi ? "Đặt lại" : "Reset"}
              </button>
            )}
            <button type="button" className="action !min-h-8 !py-1" onClick={handleCheck}>
              {checkedProc ? (vi ? "Đã tra cứu" : "Checked") : vi ? "Xem hồ sơ" : "Check"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (task === "data") {
    const steps = vi
      ? ["Tiếp nhận trực tuyến", "Kiểm tra thành phần", "Trả kết quả tại quầy"]
      : ["Online submission", "Document review", "Counter pickup"];
    return (
      <div className="paper flex h-full flex-col justify-between gap-2 border-t-[3px]" style={{ borderTopColor: "var(--paint)" }}>
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>{vi ? "Tiến độ hồ sơ mẫu" : "Sample case progress"}</span>
          <button
            type="button"
            onClick={() => setCaseStep((s) => (s + 1) % 3)}
            className="rounded-[3px] border border-current/40 px-2 py-0.5 text-[11px]"
          >
            {vi ? "Bước tiếp →" : "Next step →"}
          </button>
        </div>
        <ol className="space-y-1.5 text-xs">
          {steps.map((label, i) => (
            <li
              key={label}
              aria-current={i === caseStep ? "step" : undefined}
              className="flex items-center justify-between gap-2 border-b border-current/15 pb-1 last:border-0 last:pb-0"
              style={{ fontWeight: i === caseStep ? 600 : 400 }}
            >
              <span>
                <strong className="mr-1.5 font-mono font-semibold">{i + 1}.</strong>
                {label}
              </span>
              <span className="font-mono text-[11px] opacity-85">
                {i < caseStep
                  ? vi
                    ? "Xong"
                    : "Done"
                  : i === caseStep
                    ? vi
                      ? "Đang xử lý"
                      : "Active"
                    : vi
                      ? "Chờ"
                      : "Next"}
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (task === "confirm") {
    return (
      <div className="paper flex h-full flex-col justify-between gap-3 border-t-[3px]" style={{ borderTopColor: "var(--paint)" }} data-confirm-state={confirmState}>
        <span className="text-xs font-semibold">{vi ? "Xác nhận lịch hẹn quầy mẫu" : "Confirm sample slot"}</span>
        <output className="block text-xs leading-relaxed opacity-85">
          {confirmState === "booked"
            ? vi
              ? `Đã giữ khung ${slots[slot]} (mẫu cục bộ, không gửi máy chủ).`
              : `Reserved ${slots[slot]} (local demo, not sent to server).`
            : confirmState === "cancelled"
              ? vi
                ? "Đã hủy lịch hẹn mẫu — có thể chọn khung giờ khác."
                : "Cancelled sample slot — ready to rebook."
              : vi
                ? "Xác nhận khung 08:30 tại Quầy mẫu 02? Không yêu cầu dữ liệu cá nhân."
                : "Confirm 08:30 at Sample Desk 02? No personal details collected."}
        </output>
        <div className="flex justify-end gap-2">
          {confirmState !== "idle" ? (
            <button type="button" className="action !min-h-8 !py-1" onClick={() => setConfirmState("idle")}>
              {vi ? "Đặt lại" : "Reset"}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmState("cancelled")}
                className="rounded-[3px] border border-current/45 px-3 py-1 text-xs"
              >
                {vi ? "Hủy hẹn" : "Cancel"}
              </button>
              <button type="button" className="action !min-h-8 !py-1" onClick={() => setConfirmState("booked")}>
                {vi ? "Xác nhận hẹn" : "Confirm slot"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      data-booked-slot={bookedSlot ?? undefined}
      className="paper flex h-full flex-col justify-between gap-3 border-t-[3px]"
      style={{ borderTopColor: "var(--paint)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold">{vi ? "Đặt lịch nộp hồ sơ (mẫu)" : "Book counter slot (sample)"}</span>
        <span className="font-mono text-[11px] opacity-75">
          {bookedSlot ? `${vi ? "ĐÃ GIỮ" : "HELD"} ${bookedSlot}` : vi ? "Quầy mẫu 02" : "Desk 02"}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={vi ? "Chọn khung giờ" : "Choose time slot"}>
        {slots.map((time, i) => (
          <button
            key={time}
            type="button"
            aria-pressed={slot === i}
            onClick={() => setSlot(i)}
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <output className="text-xs opacity-85">
          {bookedSlot
            ? vi
              ? `Đã hẹn ${bookedSlot} · Mẫu cục bộ`
              : `Booked ${bookedSlot} · Local demo`
            : vi
              ? "Không thu dữ liệu cá nhân"
              : "No personal data collected"}
        </output>
        <div className="flex items-center gap-1.5">
          {bookedSlot && (
            <button
              type="button"
              onClick={() => setBookedSlot(null)}
              className="rounded-[3px] border border-current/45 px-2 py-1 text-xs"
            >
              {vi ? "Hủy" : "Cancel"}
            </button>
          )}
          <button type="button" className="action" onClick={() => setBookedSlot(slots[slot])}>
            {bookedSlot === slots[slot] ? (vi ? "Đã giữ chỗ" : "Booked") : bookedSlot ? (vi ? "Đổi giờ" : "Update") : vi ? "Đặt lịch" : "Book"}
          </button>
        </div>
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
