import * as React from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel: string;
  size?: "xs" | "sm";
  className?: string;
}

export function CopyButton({
  text,
  label,
  copiedLabel,
  ariaLabel,
  size = "sm",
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

  const heightCls = size === "xs" ? "h-7 px-2 text-xs" : "h-8 px-2.5 text-xs";

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel}
      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card font-medium text-foreground transition-[background-color,color,border-color] duration-(--kn-dur-fast) ease-(--kn-ease-out) hover:bg-muted ${heightCls} ${className}`}
    >
      {copied ? (
        <Check className="size-3.5 text-primary" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
      )}
      {label ? <span>{copied ? (copiedLabel ?? label) : label}</span> : null}
    </button>
  );
}
