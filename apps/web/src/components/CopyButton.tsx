import * as React from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import { copyToClipboard } from "../lib/clipboard";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel: string;
  size?: "xs" | "sm";
  variant?: "ghost" | "outline";
  className?: string;
  onCopied?: () => void;
}

export function CopyButton({
  text,
  label,
  copiedLabel,
  ariaLabel,
  size = "sm",
  variant = "ghost",
  className = "",
  onCopied,
}: CopyButtonProps) {
  const [status, setStatus] = React.useState<"idle" | "copied" | "error">("idle");
  const timerRef = React.useRef<number | null>(null);
  const requestSeqRef = React.useRef(0);
  const vi = typeof document !== "undefined" ? document.documentElement.lang !== "en" : true;

  const clearTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimer, [clearTimer]);

  const handleCopy = React.useCallback(async () => {
    // Cancel any previous reset timer so an older success timer can never mask a newer error.
    clearTimer();
    const seq = ++requestSeqRef.current;
    const ok = await copyToClipboard(text);
    if (seq !== requestSeqRef.current) return;

    if (!ok) {
      setStatus("error");
      return;
    }

    setStatus("copied");
    onCopied?.();
    timerRef.current = window.setTimeout(() => {
      if (seq === requestSeqRef.current) {
        setStatus("idle");
        timerRef.current = null;
      }
    }, 1600);
  }, [clearTimer, onCopied, text]);

  const sizeCls =
    size === "xs"
      ? label
        ? "h-7 px-2 text-[11px]"
        : "size-7"
      : label
        ? "h-8 px-2.5 text-xs"
        : "size-8";

  const surfaceCls =
    variant === "outline"
      ? "border border-border bg-card hover:bg-muted/70"
      : "bg-transparent hover:bg-background/80";

  const copied = status === "copied";
  const failed = status === "error";

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={ariaLabel}
        data-copy-state={status}
        className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground active:scale-[0.94] motion-reduce:transition-none ${
          failed ? "text-(--motifa-accent-fg)" : "text-muted-foreground"
        } ${sizeCls} ${surfaceCls} ${className}`}
      >
        {copied ? (
          <Check className="size-3.5 text-foreground" aria-hidden="true" />
        ) : failed ? (
          <AlertCircle className="size-3.5" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
        {label ? (
          <span className={copied ? "text-foreground" : undefined}>
            {copied ? (copiedLabel ?? label) : failed ? (vi ? "Thử lại" : "Retry") : label}
          </span>
        ) : null}
      </button>
      <span role="status" className={failed ? "text-xs text-(--motifa-accent-fg)" : "sr-only"}>
        {failed
          ? vi
            ? "Không thể sao chép — chọn thủ công hoặc thử lại"
            : "Copy failed — select manually or retry"
          : copied
            ? vi
              ? "Đã chép"
              : "Copied"
            : ""}
      </span>
    </>
  );
}
