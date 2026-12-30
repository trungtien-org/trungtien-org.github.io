import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import catalog from "../generated-catalog";
import { searchItems } from "../lib/search";
import { THEME_SWATCHES } from "../lib/theme-swatches";
import { buildExploreHref, matchRoute } from "../lib/router";

const PUBLIC_DIR = path.resolve(import.meta.dirname, "../../public");
const CHILD_LIBS = ["nibble-ui", "dial-ui", "folio-ui", "inkwell-ui", "prism-ui", "forma-ui", "gov-ui"];

describe("Catalog integrity & ecosystem invariants", () => {
  it("keeps exact Button matches first across libraries, including aliases and empty states", () => {
    for (const q of [" Button ", "button", "nut bam"]) {
      const hits = searchItems(catalog.items, q).slice(0, 7);
      expect(hits.map((i) => i.id)).toEqual(CHILD_LIBS.map((lib) => `${lib}/button`));
    }
    expect(searchItems(catalog.items, "zzz_unknown_slug_zz")).toEqual([]);
    expect(searchItems(catalog.items, "  ")).toEqual(catalog.items);
  });

  it("checks each theme palette, documentation prefix and independent group totals", () => {
    for (const lib of catalog.libraries) {
      expect(lib.themes).toHaveLength(5);
      for (const theme of lib.themes) {
        expect(THEME_SWATCHES[theme.id]).toHaveLength(4);
        expect(new URL(theme.deepLinkUrl).pathname.startsWith(`/${lib.slug}/`)).toBe(true);
      }
      const items = catalog.items.filter((item) => item.lib === lib.slug);
      for (const group of ["ui", "block", "foundation"] as const) {
        expect(items.filter((i) => i.group === group)).toHaveLength(lib[`${group}Count`]);
      }
      expect(items).toHaveLength(lib.itemCount);
      for (const item of items) {
        expect(new URL(item.docsUrl).pathname.startsWith(`/${lib.slug}/docs`)).toBe(true);
        if (item.group !== "foundation") expect(item.docsUrl.endsWith(`/${item.slug}`)).toBe(true);
      }
    }
  });

  it("aggregates the 7 libraries without losing Wave 6 coverage", () => {
    expect(catalog.version).toBe("1.2.0");
    expect(catalog.stats.libraryCount).toBe(7);
    expect(catalog.libraries).toHaveLength(7);
    expect(catalog.stats.itemCount).toBeGreaterThanOrEqual(824);
    expect(new Set(catalog.items.map((item) => item.id)).size).toBe(catalog.stats.itemCount);
    expect(catalog.items).toHaveLength(catalog.stats.itemCount);
    expect(catalog.stats.themeCount).toBe(35);
    expect(catalog.themes).toHaveLength(35);
    expect(catalog.stats.modeCount).toBe(70);
    expect(catalog.stats.skillCount).toBe(62);
    expect(catalog.skills).toHaveLength(62);
    expect(catalog.stats.comparisonCount).toBe(20);
    expect(catalog.comparisons).toHaveLength(20);
  });

  it("maps every cross-world comparison across all 7 libraries including Wave 6 micro-components", () => {
    expect(catalog.comparisons.length).toBeGreaterThanOrEqual(20);
    const keys = new Set(catalog.comparisons.map((c) => c.key));
    for (const wave6Key of [
      "segmented-control",
      "number-stepper",
      "status-dot",
      "copy-field",
      "inline-edit",
      "avatar-group",
      "rating",
      "sparkline",
      "empty-state",
    ]) {
      expect(keys.has(wave6Key)).toBe(true);
    }
    for (const comp of catalog.comparisons) {
      expect(comp.entries).toHaveLength(7);
      const libs = new Set(comp.entries.map((e) => e.lib));
      expect(libs.size).toBe(7);
      for (const entry of comp.entries) {
        expect(entry.installCmd).toMatch(/^npx shadcn@latest add https:\/\/trungtien-org\.github\.io\//);
        expect(entry.docsUrl).toMatch(/^https:\/\/trungtien-org\.github\.io\//);
      }
    }
  });

  it("keeps all 7 preview hero screenshots present without polluting top-level public/ subpaths", () => {
    for (const lib of CHILD_LIBS) {
      expect(fs.existsSync(path.join(PUBLIC_DIR, lib))).toBe(false);
      for (const name of ["hero", "button", "input"]) {
        const image = fs.readFileSync(path.join(PUBLIC_DIR, "previews", lib, `${name}.png`));
        expect(image.toString("ascii", 1, 4)).toBe("PNG");
      }
    }
    expect(fs.existsSync(path.join(PUBLIC_DIR, "llms.txt"))).toBe(true);
    expect(fs.existsSync(path.join(PUBLIC_DIR, "llms-full.txt"))).toBe(true);
    expect(fs.existsSync(path.join(PUBLIC_DIR, "r/registry.json"))).toBe(true);
    expect(fs.existsSync(path.join(PUBLIC_DIR, "sitemap.xml"))).toBe(true);
    expect(fs.existsSync(path.join(PUBLIC_DIR, "robots.txt"))).toBe(true);
  });

  it("protects all 7 child subpaths inside 404.html", () => {
    const html404 = fs.readFileSync(path.join(PUBLIC_DIR, "404.html"), "utf8");
    for (const lib of CHILD_LIBS) {
      expect(html404).toContain(`"/${lib}"`);
    }
  });
});

describe("Portal SPA router", () => {
  it("matches all 5 portal routes and falls back cleanly on unknown routes", () => {
    expect(matchRoute("/").page).toBe("home");
    expect(matchRoute("/explore").page).toBe("explore");
    expect(matchRoute("/themes").page).toBe("themes");
    expect(matchRoute("/compare").page).toBe("compare");
    expect(matchRoute("/mcp").page).toBe("mcp");
    expect(matchRoute("/unknown-page").page).toBe("not-found");
  });

  it("builds clean explore query URLs", () => {
    expect(buildExploreHref({})).toBe("/explore");
    expect(buildExploreHref({ q: "kanban", lib: "prism-ui" })).toBe("/explore?q=kanban&lib=prism-ui");
    expect(buildExploreHref({ lib: "all", group: "block" })).toBe("/explore?group=block");
  });
});
