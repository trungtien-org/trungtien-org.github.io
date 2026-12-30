import { afterEach, describe, expect, it, vi } from "vitest";
import { copyToClipboard } from "../lib/clipboard";

const origNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");
const origDocument = Object.getOwnPropertyDescriptor(globalThis, "document");

function setGlobal(name: "navigator" | "document", value: unknown) {
  Object.defineProperty(globalThis, name, {
    value,
    configurable: true,
    writable: true,
  });
}

function makeFakeDocument(execImpl: (() => boolean) | undefined) {
  const appended: Array<{ value: string; removed: boolean }> = [];
  const fakeDoc = {
    body: {
      appendChild(node: { value: string; removed: boolean }) {
        appended.push(node);
        return node;
      },
    },
    createElement() {
      const node = {
        value: "",
        style: {} as Record<string, string>,
        removed: false,
        setAttribute() {},
        select() {},
        remove() {
          node.removed = true;
        },
      };
      return node;
    },
    execCommand: execImpl,
  };
  return { fakeDoc, appended };
}

afterEach(() => {
  if (origNavigator) Object.defineProperty(globalThis, "navigator", origNavigator);
  else delete (globalThis as Record<string, unknown>).navigator;
  if (origDocument) Object.defineProperty(globalThis, "document", origDocument);
  else delete (globalThis as Record<string, unknown>).document;
  vi.restoreAllMocks();
});

describe("copyToClipboard (honest success / failure / unavailable)", () => {
  it("resolves true and writes the exact sample payload when Clipboard API succeeds", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setGlobal("navigator", { clipboard: { writeText } });
    setGlobal("document", undefined);

    const sample = "trungtien-ui add nibble-ui/button";
    const ok = await copyToClipboard(sample);
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(sample);
  });

  it("returns false when Clipboard API rejects and execCommand fallback returns false", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
    const execCommand = vi.fn().mockReturnValue(false);
    const { fakeDoc, appended } = makeFakeDocument(execCommand);
    setGlobal("navigator", { clipboard: { writeText } });
    setGlobal("document", fakeDoc);

    const ok = await copyToClipboard("sample-token-123");
    expect(ok).toBe(false);
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(appended).toHaveLength(1);
    expect(appended[0].removed).toBe(true);
  });

  it("returns false when Clipboard API is unavailable and execCommand is unavailable or throws", async () => {
    setGlobal("navigator", {});
    const { fakeDoc } = makeFakeDocument(() => {
      throw new Error("Blocked");
    });
    setGlobal("document", fakeDoc);

    expect(await copyToClipboard("sample-no-api")).toBe(false);

    setGlobal("document", makeFakeDocument(undefined).fakeDoc);
    expect(await copyToClipboard("sample-no-fallback")).toBe(false);
  });

  it("returns true only when execCommand fallback genuinely returns true and cleans up textarea", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Insecure context"));
    const execCommand = vi.fn().mockReturnValue(true);
    const { fakeDoc, appended } = makeFakeDocument(execCommand);
    setGlobal("navigator", { clipboard: { writeText } });
    setGlobal("document", fakeDoc);

    const sample = "npx shadcn@latest add https://trungtien-org.github.io/gov-ui/r/button.json";
    const ok = await copyToClipboard(sample);
    expect(ok).toBe(true);
    expect(appended[0].value).toBe(sample);
    expect(appended[0].removed).toBe(true);
  });
});
