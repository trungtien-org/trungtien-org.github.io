import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import catalog from "../generated-catalog";
import { hasSampleIllustration, previewFor, Sample, Snapshot } from "../components/Specimen";

describe("Gallery preview inventory", () => {
  it("prefers the exact reviewed library and slug, never a library hero or a different item", () => {
    const gov = catalog.items.find((i) => i.id === "gov-ui/gov-chart")!;
    const photos = { "../previews/gov-ui/gov-chart.webp": "/assets/chart.webp" };
    expect(previewFor(gov, photos)).toEqual({ src: "/assets/chart.webp", original: false });
    expect(previewFor(gov, {})).toBeUndefined();
    expect(previewFor({ ...gov, id: "gov-ui/card", slug: "card" }, photos)).toBeUndefined();
    const button = catalog.items.find((i) => i.id === "nibble-ui/button")!;
    expect(previewFor(button, photos)?.src).toBe("/previews/nibble-ui/button.png");
    const html = renderToStaticMarkup(<Snapshot item={button} vi />);
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("Ảnh tài liệu");
    // Snapshot link must never wrap interactive controls inside <a>
    expect(html).not.toContain("<button");
    expect(html).not.toContain("<input");
  });

  it("keeps hasSampleIllustration in sync with Sample output", () => {
    for (const item of catalog.items) {
      const html = renderToStaticMarkup(<Sample slug={item.slug} vi />);
      expect(hasSampleIllustration(item.slug)).toBe(!html.includes("data-unavailable"));
    }
  });

  it("reports coverage by group from the rendered fallback, without counting missing images", () => {
    const inventory = {
      foundation: { photo: 0, sample: 0, missing: 0 },
      ui: { photo: 0, sample: 0, missing: 0 },
      block: { photo: 0, sample: 0, missing: 0 },
    };
    for (const item of catalog.items) {
      const group = inventory[item.group];
      if (previewFor(item)) group.photo++;
      else {
        const html = renderToStaticMarkup(<Sample slug={item.slug} vi />);
        if (html.includes("data-unavailable")) group.missing++;
        else group.sample++;
      }
    }
    console.table(inventory);
    expect(inventory.ui.photo).toBeGreaterThanOrEqual(catalog.libraries.length * 2);
    expect(
      Object.values(inventory).reduce((sum, g) => sum + g.photo + g.sample, 0),
    ).toBeGreaterThanOrEqual(233);
  });
});
