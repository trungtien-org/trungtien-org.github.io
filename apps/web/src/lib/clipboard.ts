/**
 * Honest clipboard writer: returns true ONLY when the write actually succeeded.
 * Never swallows errors into a false-positive success, never logs the payload.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback only if available
    }
  }

  if (typeof document === "undefined" || typeof document.execCommand !== "function" || !document.body) {
    return false;
  }

  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  ta.style.pointerEvents = "none";
  document.body.appendChild(ta);
  ta.select();
  try {
    return document.execCommand("copy") === true;
  } catch {
    return false;
  } finally {
    ta.remove();
  }
}
