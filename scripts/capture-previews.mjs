// Offline preview candidates only. Never write to a child build or auto-publish screenshots.
import { createRequire } from "node:module";
import { readFile, writeFile, realpath, mkdir, stat } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { createHash } from "node:crypto";
import catalog from "../apps/web/public/catalog.json" with { type: "json" };

const { chromium } = createRequire(import.meta.url)("playwright");
const [lib, dist, staging, ...slugs] = process.argv.slice(2);
const items = catalog.items.filter((i) => i.lib === lib && (!slugs.length || slugs.includes(i.slug)));
if (!items.length || !staging || slugs.some((s) => !items.some((i) => i.slug === s)))
  throw Error("Expected <lib> <dist> <staging> [slug ...] from Hub catalog");
const root = await realpath(dist);
const out = resolve(staging, lib);
if ((out + sep).startsWith(root + sep)) throw Error("Do not stage inside dist");
if (!(await mkdir(out, { recursive: true }))) {
  throw Error("Use a fresh staging directory so stale candidates cannot be mistaken for this run");
}
const origin = "http://127.0.0.1:4770";
const prefix = `/${lib}/`;
const selector =
  process.env.HUB_PREVIEW_SELECTOR ||
  (lib === "gov-ui"
    ? 'main article > section:has(h2:text-is("Thử với dữ liệu mẫu")) > div.overflow-auto'
    : "[data-hub-preview]");
const browser = await chromium.launch();
const report = { lib, selector, root, results: [] };
const hashes = new Map();
const encoder = await browser.newPage();

// Only resolve files from this build under its public base, never fall back to the app shell.
async function serve(route) {
  const url = new URL(route.request().url());
  if (url.origin !== origin || !url.pathname.startsWith(prefix)) return route.abort();
  try {
    let file = resolve(root, decodeURIComponent(url.pathname.slice(prefix.length)));
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    file = await realpath(file);
    if (!file.startsWith(root + sep)) throw Error("Outside build");
    await route.fulfill({ path: file });
  } catch {
    await route.fulfill({ status: 404, body: "Not found" });
  }
}

async function capture(item) {
  if (item.group === "foundation" || item.slug.endsWith("-provider"))
    throw Error("non-visual foundation/provider");
  const page = await browser.newPage({
    viewport: { width: 760, height: 1000 },
    reducedMotion: "reduce",
    colorScheme: "light",
    locale: "vi-VN",
    serviceWorkers: "block",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(4000);
  try {
    await page.route("**/*", serve);
    const path = new URL(item.docsUrl).pathname;
    const res = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
    if (res.status() !== 200) throw Error(`HTTP ${res.status()}`);
    let stage = page.locator(selector);
    await stage
      .first()
      .waitFor({ state: "visible", timeout: 2000 })
      .catch(() => {
        throw Error("no visible preview stage");
      });
    if ((await stage.count()) !== 1) throw Error("no unique preview stage");
    if (
      new URL(page.url()).pathname.replace(/\/$/, "") !== path.replace(/\/$/, "") ||
      (await page.locator("main h1:visible").count()) !== 1
    )
      throw Error("unexpected page");
    if (
      lib === "gov-ui" &&
      !(await page.locator("main article > nav").first().innerText()).trim().endsWith("/ " + item.slug)
    )
      throw Error("wrong breadcrumb");
    if (lib === "gov-ui" && ["dialog", "alert-dialog", "sheet", "drawer"].includes(item.slug)) {
      const trigger = stage.getByRole("button");
      if ((await trigger.count()) !== 1) throw Error("ambiguous trigger");
      await trigger.click();
      stage = page.locator("[role=dialog]:visible,[role=alertdialog]:visible,dialog[open]");
      await stage.waitFor({ timeout: 1200 });
    }
    if (["context-menu", "dropdown-menu", "tooltip", "hover-card"].includes(item.slug)) {
      // Do not accept a trigger/instruction in place of the actual floating content.
      throw Error("requires an open overlay adapter");
    }
    await stage.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const reason = await stage.evaluate((el) => {
      if (
        el.matches("main,article,body") ||
        el.querySelector("h1") ||
        /npx shadcn@|Thử với dữ liệu mẫu|Page not found|Chưa có bản xem|Coming soon/i.test(el.innerText)
      )
        return "docs shell or placeholder";
      if (
        !el.childElementCount ||
        el.scrollWidth > el.clientWidth + 2 ||
        el.scrollHeight > el.clientHeight + 2
      )
        return "empty or overflowing";
      if (
        el.querySelector("[aria-busy=true]") ||
        [...el.querySelectorAll("img")].some((i) => !i.complete || !i.naturalWidth)
      )
        return "loading or broken image";
      const controls = el.querySelectorAll("button");
      if (
        controls.length === 1 &&
        el.innerText.trim() === controls[0].innerText.trim() &&
        /^(Mở|Hiện|Xem|Open|Show)(?:\s|$)/iu.test(el.innerText.trim())
      )
        return "trigger only";
      return "";
    });
    if (reason) throw Error(reason);
    const box = await stage.boundingBox();
    if (!box || box.height > 900 || box.height < 16 || box.width < 30) throw Error("unsafe crop size");
    const png = await stage.screenshot({ animations: "disabled", caret: "hide", timeout: 3000 });
    if (errors.length) throw Error("hydration error");
    // Encode separately from the page under review. A flat image or frame alone is not evidence.
    const webp = await encoder.evaluate(async (data) => {
      const image = new Image();
      image.src = "data:image/png;base64," + data;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(4, 4, image.width - 8, image.height - 8).data;
      let detail = 0;
      for (let i = 4; i < pixels.length; i += 4)
        if (
          Math.abs(pixels[i] - pixels[i - 4]) +
            Math.abs(pixels[i + 1] - pixels[i - 3]) +
            Math.abs(pixels[i + 2] - pixels[i - 2]) >
          75
        )
          detail++;
      if (detail < 45) return "";
      // Remove only uniform right-hand whitespace on compact, left-aligned controls.
      if (canvas.height < 160) {
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let right = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (
            Math.abs(data[i] - data[0]) +
              Math.abs(data[i + 1] - data[1]) +
              Math.abs(data[i + 2] - data[2]) >
            15
          )
            right = Math.max(right, (i / 4) % canvas.width);
        }
        if (right > 0 && right < canvas.width * 0.7) {
          canvas.width = right + 9;
          ctx.drawImage(image, 0, 0);
        }
      }
      return canvas.toDataURL("image/webp", 0.89).split(",")[1];
    }, png.toString("base64"));
    if (!webp) throw Error("blank or insufficient detail");
    const bytes = Buffer.from(webp, "base64");
    const fingerprint = createHash("sha256").update(bytes).digest("hex");
    if (hashes.has(fingerprint)) throw Error(`same pixels as ${hashes.get(fingerprint)}`);
    hashes.set(fingerprint, item.slug);
    const file = `${item.slug}.webp`;
    await writeFile(join(out, file), bytes);
    return {
      file,
      bytes: bytes.length,
      path,
      heading: await page.locator("main h1:visible").innerText(),
    };
  } finally {
    await page.close();
  }
}

try {
  for (const item of items) {
    const result = { slug: item.slug, group: item.group };
    try {
      Object.assign(result, await capture(item));
    } catch (error) {
      result.missing = error.message.split("\n")[0];
    }
    report.results.push(result);
  }
  const suffix = slugs.length ? "-subset" : "";
  await writeFile(join(out, `report${suffix}.json`), JSON.stringify(report, null, 2) + "\n");
  const candidates = report.results.filter((r) => r.file);
  await encoder.setViewportSize({ width: 1280, height: 900 });
  for (let i = 0; i < candidates.length; i += 20) {
    const cards = await Promise.all(
      candidates
        .slice(i, i + 20)
        .map(
          async (r) =>
            `<div>${r.slug}<img src="data:image/webp;base64,${await readFile(join(out, r.file), "base64")}"></div>`,
        ),
    );
    await encoder.setContent(
      "<style>body{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;background:#eee;font:14px sans-serif}div{padding:6px;background:white}img{display:block;width:298px;height:170px;object-fit:scale-down}</style>" +
        cards.join(""),
    );
    await encoder.screenshot({ path: join(out, `sheet${suffix}-${i / 20 + 1}.png`), fullPage: true });
  }
  console.log(`${lib}: ${candidates.length}/${items.length} candidates for review`);
  console.table(report.results.filter((r) => r.missing).map(({ slug, missing }) => ({ slug, missing })));
} finally {
  await browser.close();
}
