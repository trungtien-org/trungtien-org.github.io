import * as React from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel: string;
  size?: "xs" | "sm";
  variant?: "ghost" | "outline";
  className?: string;
}

export function CopyButton({
  text,
  label,
  copiedLabel,
  ariaLabel,
  size = "sm",
  variant = "ghost",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }, [text]);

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

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium text-muted-foreground transition-[background-color,color,transform] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:text-foreground active:scale-[0.94] motion-reduce:transition-none ${sizeCls} ${surfaceCls} ${className}`}
    >
      {copied ? (
        <Check className="size-3.5 text-foreground" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
      {label ? (
        <span className={copied ? "text-foreground" : undefined}>
          {copied ? (copiedLabel ?? label) : label}
        </span>
      ) : null}
    </button>
  );
}
