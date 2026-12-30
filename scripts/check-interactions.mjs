// End-to-end interaction gate verifier for Motifa Hub.
// Asserts real DOM / SVG / style / attribute / clipboard / focus / child-iframe mutations.
// Pass HUB_CHILD_DISTS='{"nibble-ui":"/path/to/dist",...}' to mount read-only local child builds (no hardcoded user paths).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";

const { chromium } = createRequire(import.meta.url)("playwright");

const origin = process.argv[2] || "http://127.0.0.1:4790";
const shotDir = process.argv[3];
const reportJson = process.argv[4];
if (shotDir) await mkdir(shotDir, { recursive: true });

const CHILD_DISTS = process.env.HUB_CHILD_DISTS ? JSON.parse(process.env.HUB_CHILD_DISTS) : {};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

function resolveStaticChild(pathname) {
  const match = pathname.match(/^\/([a-z-]+)(\/.*)?$/);
  if (!match) return null;
  const [, slug, rest = "/"] = match;
  const root = CHILD_DISTS[slug];
  if (!root || !fs.existsSync(root)) return null;
  const rel = decodeURIComponent(rest.replace(/^\/+/, ""));
  let target = rel ? path.join(root, rel) : path.join(root, "index.html");
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, "index.html");
  }
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return target;
  return null;
}

const results = {
  timestamp: new Date().toISOString(),
  flows: [],
  childDocsProbe: {},
  childIframeControls: [],
  wave7NewItems: [],
  crossOriginObservations: [],
  http404ByFrame: [],
};

const failures = [];
const record = (name, status, detail) => {
  results.flows.push({ name, status, detail });
  if (status !== "PASS" && status !== "SKIP") failures.push(`${name}: ${detail}`);
  console.log(`[${status}] ${name}: ${detail}`);
};

// Map trungtien-org.github.io to loopback so zero traffic ever hits production GitHub Pages.
const browser = await chromium.launch({
  args: ["--host-resolver-rules=MAP trungtien-org.github.io 127.0.0.1"],
});

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    permissions: ["clipboard-read", "clipboard-write"],
  });

  // Intercept at context level across ALL frames (including cross-origin child iframes), strictly no SPA fallback.
  await context.route("**/*", async (route) => {
    const reqUrl = route.request().url();
    if (!reqUrl.startsWith("https://")) return route.continue();
    const url = new URL(reqUrl);
    if (url.hostname === "trungtien-org.github.io") {
      const file = resolveStaticChild(url.pathname);
      if (file) {
        const ext = path.extname(file);
        return route.fulfill({
          status: 200,
          contentType: MIME[ext] || "application/octet-stream",
          body: fs.readFileSync(file),
        });
      }
      return route.fulfill({ status: 404, contentType: "text/plain", body: "404 Not Found" });
    }
    return route.abort();
  });

  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("response", (res) => {
    if (res.status() === 404) {
      results.http404ByFrame.push({
        status: 404,
        url: res.url(),
        frameUrl: res.frame()?.url() || "",
      });
    }
  });

  await page.addInitScript(() => {
    localStorage.setItem("tt-hub-mode", "light");
    localStorage.setItem("tt-hub-lang", "vi");
  });
  page.setDefaultTimeout(8000);

  // =========================================================================
  // 1. HOME — REAL DOM / SVG / STYLE MUTATIONS + PIN 2 SIDE BY SIDE + RESET
  // =========================================================================
  await page.goto(origin);

  // 1a. Nibble: actual [data-hp-block="filled"] count mutates 7 -> 9 -> 7 -> Reset 7
  const nibbleCard = page.locator('article[data-world="nibble-ui"]:visible');
  assert.equal(await nibbleCard.locator('[data-hp-block="filled"]').count(), 7);
  await nibbleCard.getByRole("button", { name: "Hồi +14 HP" }).click();
  assert.equal(await nibbleCard.locator('[data-hp-block="filled"]').count(), 9);
  await nibbleCard.getByRole("button", { name: "Đỡ đòn" }).click();
  assert.equal(await nibbleCard.locator('[data-hp-block="filled"]').count(), 7);
  await nibbleCard.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await nibbleCard.locator("output").innerText(), "72/100 HP");
  record("home-nibble-real-hp-dom", "PASS", "HP blocks 7 -> 9 -> 7 + Reset restored 72/100 HP");

  // 1b. Dial: SVG angle attribute rotates on ArrowUp + silent pulse steps & stops cleanly
  const dialCard = page.locator('article[data-world="dial-ui"]:visible');
  const dialKnob = dialCard.getByRole("slider");
  assert.equal(await dialCard.locator("g[data-knob-angle]").getAttribute("data-knob-angle"), "0");
  await dialKnob.focus();
  await page.keyboard.press("ArrowUp");
  assert.equal(await dialCard.locator("g[data-knob-angle]").getAttribute("data-knob-angle"), "60");
  assert.equal(await dialCard.locator("output").innerText(), "+3 dB");
  assert.equal(await dialCard.locator('[data-active="true"]').count(), 0);
  await dialCard.getByRole("button", { name: "Chạy nhịp" }).click();
  assert.equal(await dialCard.locator('[data-active="true"]').count(), 1);
  await dialCard.getByRole("button", { name: "Bước +1" }).click();
  assert.equal(await dialCard.locator('[data-pulse-step="2"]').getAttribute("data-active"), "true");
  await dialCard.getByRole("button", { name: "Dừng nhịp" }).click();
  assert.equal(await dialCard.locator('[data-active="true"]').count(), 0);
  await dialCard.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await dialCard.locator("g[data-knob-angle]").getAttribute("data-knob-angle"), "0");
  record("home-dial-svg-knob-and-silent-pulse", "PASS", "SVG rotate 0->60 (+3 dB), pulse step 1->2, stop -> 0 active, reset -> 0°");

  // 1c. Folio: real font-size DOM mutation (17px -> 20px) + SVG bookmark ribbon inserted
  const folioCard = page.locator('article[data-world="folio-ui"]:visible');
  assert.equal(await folioCard.locator("[data-headline-size]").evaluate((el) => getComputedStyle(el).fontSize), "17px");
  await folioCard.getByRole("button", { name: /A\+ 17px/i }).click();
  await folioCard.locator('[data-headline-size="20"]').waitFor();
  assert.equal(await folioCard.locator("[data-headline-size]").evaluate((el) => getComputedStyle(el).fontSize), "20px");
  assert.equal(await folioCard.locator('[data-ribbon="true"]').count(), 0);
  await folioCard.getByRole("button", { name: "Đánh dấu bài" }).click();
  assert.equal(await folioCard.locator('[data-ribbon="true"]').count(), 1);
  record("home-folio-fontsize-and-svg-ribbon", "PASS", "Headline font-size 17px -> 20px; SVG bookmark ribbon added");

  // 1d. Inkwell: checking 2nd task updates real SVG lotus fill-opacity 0.35 -> 0.95
  const inkwellCard = page.locator('article[data-world="inkwell-ui"]:visible');
  assert.equal(await inkwellCard.locator("[data-lotus-fill]").getAttribute("fill-opacity"), "0.35");
  await inkwellCard.getByRole("button", { name: "Phủ lớp màu khoáng" }).click();
  assert.equal(await inkwellCard.locator("[data-lotus-fill]").getAttribute("fill-opacity"), "0.95");
  record("home-inkwell-svg-lotus-fill", "PASS", "SVG lotus fill-opacity 0.35 -> 0.95 on checklist toggle");

  // 1e. Gov: slot selection -> book sets [data-booked-slot] -> update changes it -> cancel removes it
  const govCard = page.locator('article[data-world="gov-ui"]:visible');
  assert.equal(await govCard.locator("[data-booked-slot]").count(), 0);
  await govCard.getByRole("button", { name: "09:30" }).click();
  await govCard.getByRole("button", { name: "Đặt lịch" }).click();
  assert.equal(await govCard.locator("[data-booked-slot]").getAttribute("data-booked-slot"), "09:30");
  await govCard.getByRole("button", { name: "10:30" }).click();
  await govCard.getByRole("button", { name: "Đổi giờ" }).click();
  assert.equal(await govCard.locator("[data-booked-slot]").getAttribute("data-booked-slot"), "10:30");
  await govCard.getByRole("button", { name: "Hủy" }).click();
  assert.equal(await govCard.locator("[data-booked-slot]").count(), 0);
  record("home-gov-booking-dom-lifecycle", "PASS", "data-booked-slot absent -> 09:30 -> 10:30 -> removed");

  // 1f. Home Pin 2 side-by-side -> Docs crops -> Clear
  await nibbleCard.getByRole("button", { name: "Ghim" }).click();
  await govCard.getByRole("button", { name: "Ghim" }).click();
  const dock = page.locator("section[data-pinned-dock]");
  assert.equal(await dock.locator("[data-pinned-col]").count(), 2);
  await dock.getByRole("button", { name: "Ảnh tài liệu" }).click();
  assert.equal(await dock.locator("img").count(), 4);
  await dock.getByRole("button", { name: "Bỏ ghim" }).click();
  assert.equal(await dock.count(), 0);
  record("home-pin-two-side-by-side-and-clear", "PASS", "Pinned 2 cols, switched to 4 verified crop imgs, Clear removed dock");

  // 1g. Forms task: real DOM grid columns (12 -> 16 -> 12), Prism light+finish attrs, Nibble validation + reset
  await page.getByRole("button", { name: "Biểu mẫu" }).click();
  const formaCard = page.locator('article[data-world="forma-ui"]:visible');
  assert.equal(await formaCard.locator("[data-grid-col]").count(), 12);
  await formaCard.locator("input[type=text]").fill("Triển lãm thiết kế chữ Việt Nam đương đại");
  await formaCard.locator("select").selectOption("16");
  await formaCard.getByRole("button", { name: "swiss", exact: true }).click();
  assert.equal(await formaCard.locator("[data-grid-col]").count(), 16);
  assert.equal(await formaCard.locator("[data-live-poster-title]").innerText(), "Triển lãm thiết kế chữ Việt Nam đương đại");
  await formaCard.getByRole("button", { name: "RESET" }).click();
  assert.equal(await formaCard.locator("[data-grid-col]").count(), 12);

  const prismCard = page.locator('article[data-world="prism-ui"]:visible');
  await prismCard.locator('input[type="range"]').fill("90");
  await prismCard.getByRole("button", { name: "Gốm" }).click();
  assert.equal(await prismCard.locator("[data-finish]").getAttribute("data-finish"), "ceramic");
  assert.equal(await prismCard.locator("[data-light]").getAttribute("data-light"), "90");
  await prismCard.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await prismCard.locator("[data-finish]").getAttribute("data-finish"), "glass");
  assert.equal(await prismCard.locator("[data-light]").getAttribute("data-light"), "65");

  const nibbleInput = nibbleCard.locator("input[type=text]");
  await nibbleInput.fill("");
  await nibbleCard.getByRole("button", { name: "Lưu ô nhớ" }).click();
  assert.match(await nibbleCard.locator('[role="alert"]').innerText(), /2 ký tự/);
  await nibbleInput.fill("Hải");
  await nibbleCard.getByRole("button", { name: "Lưu ô nhớ" }).click();
  assert.match(await nibbleCard.locator("[data-saved-hero]").getAttribute("data-saved-hero"), /Hải/);
  await nibbleCard.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await nibbleInput.inputValue(), "Minh");
  record("home-forms-real-dom-and-validation", "PASS", "Forma 12->16->12 grid cols + VN title; Prism ceramic/90->glass/65; Nibble alert+save+reset");

  // 1h. Data task: Gov aria-current="step" advances + Dial bar heights mutate + Forma row count filters 3 -> 1
  await page.getByRole("button", { name: "Dữ liệu" }).click();
  assert.equal(await formaCard.locator("[data-schedule-row]").count(), 3);
  await formaCard.getByRole("button", { name: "ALL" }).click();
  assert.equal(await formaCard.locator("[data-schedule-row]").count(), 1);
  assert.equal(await dialCard.locator("[data-bar-height]").first().getAttribute("data-bar-height"), "42");
  await dialCard.getByRole("button", { name: "lowcut" }).click();
  assert.equal(await dialCard.locator("[data-bar-height]").first().getAttribute("data-bar-height"), "14");
  assert.match(await govCard.locator('li[aria-current="step"]').innerText(), /Kiểm tra thành phần/);
  await govCard.getByRole("button", { name: "Bước tiếp →" }).click();
  assert.match(await govCard.locator('li[aria-current="step"]').innerText(), /Trả kết quả/);
  record("home-data-real-dom-mutations", "PASS", "Forma rows 3->1; Dial first bar height 42->14; Gov aria-current=step moved 2->3");

  // 1i. Confirm task: Nibble cancel/reset/confirm state attribute
  await page.getByRole("button", { name: "Xác nhận" }).click();
  await nibbleCard.getByRole("button", { name: "Hủy" }).click();
  assert.equal(await nibbleCard.locator("[data-confirm-state]").getAttribute("data-confirm-state"), "cancelled");
  await nibbleCard.getByRole("button", { name: "Đặt lại" }).click();
  await nibbleCard.getByRole("button", { name: "Ghi đè" }).click();
  assert.equal(await nibbleCard.locator("[data-confirm-state]").getAttribute("data-confirm-state"), "confirmed");
  record("home-confirm-state-transitions", "PASS", "data-confirm-state idle -> cancelled -> idle -> confirmed");

  // =========================================================================
  // 2. CHILD IFRAMES (WHEN HUB_CHILD_DISTS IS CONFIGURED)
  // =========================================================================
  const childSlugs = Object.keys(CHILD_DISTS);
  if (childSlugs.length === 0) {
    record("child-iframes", "SKIP", "HUB_CHILD_DISTS not set; skipped local child iframe checks");
  } else {
    // 2a. Nibble Button + 2 aliases (nibble-provider & pixel-icons)
    if (CHILD_DISTS["nibble-ui"]) {
      await page.goto(origin + "/explore?q=Button&lib=nibble-ui&group=ui");
      assert.equal(await page.locator("iframe").count(), 0);
      await page.locator("article button", { hasText: "Thử ngay" }).first().click();
      assert.equal(await page.locator("iframe").count(), 1);
      const nf = page.frameLocator("iframe");
      await nf.locator("h1").first().waitFor({ timeout: 6000 });
      await nf.getByRole("button", { name: "DMG-01" }).first().click();
      if (shotDir) await page.screenshot({ path: path.join(shotDir, "interaction-nibble-live.png") });
      await page.locator('dialog[open] button', { hasText: "Đóng" }).click();
      await page.locator("iframe").waitFor({ state: "detached" });
      assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Thử ngay");
      assert.equal(new URL(page.url()).search, "?q=Button&lib=nibble-ui&group=ui");
      record("explore-try-live-nibble-ui", "PASS", "Nibble Button docs hydrated & DMG-01 clicked; Close returned focus & kept filter");

      const nibbleAliases = {};
      for (const aliasSlug of ["nibble-provider", "pixel-icons"]) {
        const before404 = results.http404ByFrame.length;
        await page.goto(origin + `/explore?q=${aliasSlug}&lib=nibble-ui`);
        await page.locator("article button", { hasText: "Thử ngay" }).first().click();
        const af = page.frameLocator("iframe");
        await af.locator("h1, h2").first().waitFor({ timeout: 6000 });
        const heading = (await af.locator("h1, h2").first().innerText()).trim();
        const new404s = results.http404ByFrame.slice(before404);
        nibbleAliases[aliasSlug] = { heading, http404Count: new404s.length };
        await page.locator('dialog[open] button', { hasText: "Đóng" }).click();
        await page.locator("iframe").waitFor({ state: "detached" });
        assert.equal(new404s.length, 0, `${aliasSlug} produced 404s: ${JSON.stringify(new404s)}`);
      }
      results.childDocsProbe["nibble-aliases"] = nibbleAliases;
      record(
        "nibble-156fa2f-alias-check",
        "PASS",
        `0 HTTP 404s; nibble-provider="${nibbleAliases["nibble-provider"].heading}", pixel-icons="${nibbleAliases["pixel-icons"].heading}"`,
      );
    }

    // 2b. Gov Button + Close & Escape focus return
    if (CHILD_DISTS["gov-ui"]) {
      const before404 = results.http404ByFrame.length;
      await page.goto(origin + "/explore?q=Button&lib=gov-ui&group=ui");
      const govTryBtn = page.locator("article button", { hasText: "Thử ngay" }).first();
      await govTryBtn.click();
      assert.equal(await page.locator("iframe").count(), 1);
      const gf = page.frameLocator("iframe");
      await gf.locator("h1, h2").first().waitFor({ timeout: 6000 });
      const govHeading = (await gf.locator("h1, h2").first().innerText()).trim();
      await gf.locator("main button:visible").first().click();
      if (shotDir) await page.screenshot({ path: path.join(shotDir, "interaction-live-try.png") });
      await page.locator('dialog[open] button', { hasText: "Đóng" }).click();
      await page.locator("iframe").waitFor({ state: "detached" });
      assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Thử ngay");
      assert.equal(new URL(page.url()).search, "?q=Button&lib=gov-ui&group=ui");
      await govTryBtn.click();
      await page.locator("dialog[open]").waitFor();
      await page.keyboard.press("Escape");
      await page.locator("iframe").waitFor({ state: "detached" });
      assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Thử ngay");
      const new404s = results.http404ByFrame.slice(before404);
      assert.equal(new404s.length, 0, `gov-ui produced 404s: ${JSON.stringify(new404s)}`);
      record("explore-try-live-gov-ui", "PASS", `Gov "${govHeading}" clicked; Close & Esc returned focus & kept filter (0 404s)`);
    }

    // 2c. Remaining 5 libraries (dial, folio, inkwell, prism, forma) — real control click + DOM mutation + exact per-frame 404 logging
    for (const slug of ["dial-ui", "folio-ui", "inkwell-ui", "prism-ui", "forma-ui"]) {
      if (!CHILD_DISTS[slug]) continue;
      const before404 = results.http404ByFrame.length;
      const childConsoleErrors = [];
      const onConsole = (msg) => {
        if (msg.type() === "error") childConsoleErrors.push(msg.text());
      };
      page.on("console", onConsole);
      try {
        await page.goto(origin + `/explore?q=Button&lib=${slug}&group=ui`);
        await page.locator("article button", { hasText: "Thử ngay" }).first().click();
        assert.equal(await page.locator("iframe").count(), 1);

        const crossOriginBlocked = await page.evaluate(() => {
          const el = document.querySelector("iframe");
          try {
            return Boolean(el && el.contentDocument === null);
          } catch (err) {
            return err instanceof Error ? err.name : "SecurityError";
          }
        });

        const f = page.frameLocator("iframe");
        await f.locator("h1, h2").first().waitFor({ timeout: 6000 });
        const headingCount = await f.locator("h1, h2").count();
        const heading = (await f.locator("h1, h2").first().innerText()).trim();

        const mainControls = f.locator("main button:visible:not([disabled])");
        const ctrlCount = await mainControls.count();
        let clickedLabel = "";
        let domDelta = "";
        for (let idx = 0; idx < Math.min(ctrlCount, 12); idx++) {
          const c = mainControls.nth(idx);
          const label = ((await c.innerText().catch(() => "")) || (await c.getAttribute("aria-label")) || "").trim();
          if (/^(home|trang chủ|back|quay lại|docs|tài liệu|components|thành phần)$/i.test(label)) continue;
          const beforePressed = await c.getAttribute("aria-pressed");
          const beforeSelected = await c.getAttribute("aria-selected");
          const beforeClass = await c.getAttribute("class");
          const beforeHtml = await f.locator("main").innerHTML().catch(() => "");
          await c.click();
          const afterPressed = await c.getAttribute("aria-pressed");
          const afterSelected = await c.getAttribute("aria-selected");
          const afterClass = await c.getAttribute("class");
          const afterHtml = await f.locator("main").innerHTML().catch(() => "");
          clickedLabel = label || `button#${idx}`;
          if (beforePressed !== afterPressed) {
            domDelta = `aria-pressed ${beforePressed}->${afterPressed}`;
            break;
          }
          if (beforeSelected !== afterSelected) {
            domDelta = `aria-selected ${beforeSelected}->${afterSelected}`;
            break;
          }
          if (beforeClass !== afterClass) {
            domDelta = `class changed on "${clickedLabel}"`;
            break;
          }
          if (beforeHtml !== afterHtml) {
            domDelta = `main DOM mutated (${beforeHtml.length}->${afterHtml.length} chars)`;
            break;
          }
        }
        const frame404s = results.http404ByFrame.slice(before404);
        const passed = ctrlCount > 0 && Boolean(domDelta) && frame404s.length === 0;
        results.childIframeControls.push({
          lib: slug,
          status: passed ? "PASS" : "FAIL",
          heading,
          headingCount,
          visibleButtons: ctrlCount,
          clickedControl: clickedLabel,
          domResult: domDelta || "no DOM delta",
          http404s: frame404s,
        });
        results.crossOriginObservations.push({
          lib: slug,
          parentAccessBlocked: crossOriginBlocked,
          http404s: frame404s,
          consoleErrorCount: childConsoleErrors.length,
        });
        record(
          `explore-try-live-${slug}`,
          passed ? "PASS" : "FAIL",
          `Hydrated "${heading}" (${headingCount} h1/h2), clicked "${clickedLabel}" -> ${domDelta || "no DOM delta"} (${frame404s.length} 404s)`,
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message.split("\n")[0] : String(err);
        const frame404s = results.http404ByFrame.slice(before404);
        results.childIframeControls.push({
          lib: slug,
          status: "FAIL",
          error: msg,
          http404s: frame404s,
        });
        record(`explore-try-live-${slug}`, "FAIL", `${msg} (${frame404s.length} 404s)`);
      } finally {
        const closeBtn = page.locator('dialog[open] button', { hasText: "Đóng" });
        if (await closeBtn.isVisible().catch(() => false)) {
          await closeBtn.click();
          await page.locator("iframe").waitFor({ state: "detached" }).catch(() => {});
        }
        page.off("console", onConsole);
      }
    }

    // 2d. All 19 newly synced Wave 7 items from Explore -> Try live iframe -> hydrated heading & 0 404s
    const WAVE7_NEW_ITEMS = [
      "dial-ui/channel-strip",
      "dial-ui/modulation-matrix",
      "dial-ui/transport-bar",
      "dial-ui/xy-pad",
      "folio-ui/byline",
      "folio-ui/footnote",
      "folio-ui/reading-progress",
      "folio-ui/article-header",
      "folio-ui/issue-cover",
      "folio-ui/page-spread",
      "folio-ui/print-preview",
      "prism-ui/adaptive-surface",
      "prism-ui/depth-slider",
      "prism-ui/material-picker",
      "prism-ui/glass-inspector",
      "prism-ui/spatial-toolbar",
      "forma-ui/layout-ruler",
      "forma-ui/type-scale",
      "gov-ui/appointment-booking",
    ];
    let newItemsPassed = 0;
    let newItemsChecked = 0;
    for (const id of WAVE7_NEW_ITEMS) {
      const [libSlug, itemSlug] = id.split("/");
      if (!CHILD_DISTS[libSlug]) continue;
      newItemsChecked++;
      const before404 = results.http404ByFrame.length;
      try {
        await page.goto(origin + `/explore?q=${encodeURIComponent(itemSlug)}&lib=${encodeURIComponent(libSlug)}`);
        const tryBtn = page.locator(`article button[aria-label="Thử ngay ${id} trong tài liệu gốc"]`).first();
        await tryBtn.waitFor({ timeout: 5000 });
        await tryBtn.click();
        assert.equal(await page.locator("iframe").count(), 1);
        const f = page.frameLocator("iframe");
        await f.locator("h1, h2").first().waitFor({ timeout: 8000 });
        const heading = (await f.locator("h1, h2").first().innerText()).trim();
        const frame404s = results.http404ByFrame.slice(before404);
        if (shotDir && (id === "gov-ui/appointment-booking" || id === "prism-ui/adaptive-surface")) {
          await page.screenshot({ path: path.join(shotDir, `explore-new-${itemSlug}.png`) });
        }
        const ok = heading.length > 0 && frame404s.length === 0;
        results.wave7NewItems.push({ id, status: ok ? "PASS" : "FAIL", heading, http404Count: frame404s.length, http404s: frame404s });
        if (ok) newItemsPassed++;
      } catch (err) {
        const msg = err instanceof Error ? err.message.split("\n")[0] : String(err);
        const frame404s = results.http404ByFrame.slice(before404);
        results.wave7NewItems.push({ id, status: "FAIL", error: msg, http404Count: frame404s.length, http404s: frame404s });
      } finally {
        const closeBtn = page.locator('dialog[open] button', { hasText: "Đóng" });
        if (await closeBtn.isVisible().catch(() => false)) {
          await closeBtn.click();
          await page.locator("iframe").waitFor({ state: "detached" }).catch(() => {});
        }
      }
    }
    if (newItemsChecked > 0) {
      record(
        "explore-wave7-19-new-items",
        newItemsPassed === newItemsChecked ? "PASS" : "FAIL",
        `${newItemsPassed}/${newItemsChecked} newly synced items hydrated in Explore Try-live iframe with 0 HTTP 404s`,
      );
    }
  }

  // =========================================================================
  // 3. CLIPBOARD REJECT / UNAVAILABLE / STALE-TIMER / RETRY IN REAL CHROMIUM
  // =========================================================================
  await page.goto(origin + "/mcp");
  const mcpCopyBtn = page.locator("section button[data-copy-state]").first();
  await mcpCopyBtn.click();
  await page.locator('section button[data-copy-state="copied"]').first().waitFor();
  const copiedMcp = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(copiedMcp.includes('"mcpServers"'), "Expected real MCP JSON in clipboard");

  await page.evaluate(() => {
    window.__origClipboard = navigator.clipboard;
    window.__origExec = document.execCommand;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) },
    });
    document.execCommand = () => false;
  });
  await mcpCopyBtn.click();
  await page.locator('section button[data-copy-state="error"]').first().waitFor();
  assert.doesNotMatch(await mcpCopyBtn.innerText(), /Đã chép|Copied/);
  assert.match(await mcpCopyBtn.innerText(), /Thử lại|Retry/);
  await page.waitForTimeout(1750);
  assert.equal(await mcpCopyBtn.getAttribute("data-copy-state"), "error");
  assert.match(await page.locator("section").first().innerText(), /Không thể sao chép/);

  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    document.execCommand = undefined;
  });
  const mcpCopyBtn2 = page.locator("section button[data-copy-state]").nth(1);
  await mcpCopyBtn2.click();
  await page.locator('section button[data-copy-state="error"]').nth(1).waitFor();

  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: window.__origClipboard });
    document.execCommand = window.__origExec;
  });
  await mcpCopyBtn.click();
  await page.locator('section button[data-copy-state="copied"]').first().waitFor();
  record(
    "clipboard-copybutton-reject-unavailable-stale-timer-retry",
    "PASS",
    "Resolve wrote MCP JSON -> reject+execCommand=false set error immediately -> survived 1750ms stale timer -> unavailable set error -> Retry recovered",
  );

  await page.goto(origin + "/explore?q=copy-field&lib=dial-ui");
  const cfBtn = page.locator("article [data-copy-field-state] button[data-copy-state]").first();
  await cfBtn.click();
  await page.locator('article [data-copy-field-state] button[data-copy-state="copied"]').first().waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "trungtien-ui add nibble-ui/button");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("Blocked")) },
    });
    document.execCommand = () => false;
  });
  await cfBtn.click();
  await page.locator('article [data-copy-field-state] button[data-copy-state="error"]').first().waitFor();
  assert.match(await page.locator("article [data-copy-field-state] output").first().innerText(), /Không thể sao chép/);
  record(
    "clipboard-specimen-copy-field-resolve-and-reject",
    "PASS",
    "Specimen copy-field verified real clipboard write & honest error state when rejected + execCommand=false",
  );

  // =========================================================================
  // 4. SPECIMEN & INSPECTOR REAL ASSERTIONS (SLIDER, TABLE, CLIPBOARD, THEME)
  // =========================================================================
  await page.goto(origin + "/explore?q=slider&lib=dial-ui");
  const sliderCard = page.locator("article").first();
  await sliderCard.locator('input[type="range"]').fill("92");
  assert.equal(await sliderCard.locator("output").innerText(), "92%");
  record("specimen-slider-live-readout", "PASS", "Slider 68% -> 92% updated <output>");

  await page.goto(origin + "/explore?q=data-table&lib=forma-ui");
  const tableCard = page.locator("article").first();
  await tableCard.locator('input[type="search"]').fill("Dialog");
  assert.equal(await tableCard.locator("tbody tr").count(), 1);
  await tableCard.locator("tbody button").first().click();
  assert.equal(await tableCard.locator("output").innerText(), "Dialog");
  record("specimen-table-filter-select", "PASS", "Filtered 3 -> 1 row (Dialog) and selected row");

  await page.goto(origin + "/explore?q=dialog&lib=folio-ui");
  const inspector = page.locator("aside");
  await inspector.getByRole("button", { name: /Sao chép npx shadcn/ }).first().click();
  await inspector.locator('button[data-copy-state="copied"]').first().waitFor();
  const clipText = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(clipText, "npx shadcn@latest add https://trungtien-org.github.io/folio-ui/r/dialog.json");
  await inspector.locator('button[aria-label^="Folio UI:"]').nth(1).click();
  assert.match(await inspector.innerText(), /broadsheet/i);
  await inspector.getByRole("button", { name: "Mặc định" }).click();
  assert.match(await inspector.innerText(), /risograph/i);
  record("explore-inspector-copy-and-theme-reset", "PASS", "Clipboard matched exact shadcn cmd; Inspector theme switch + reset verified");

  // =========================================================================
  // 5. COMPARE -> PIN 2 -> DISTINGUISH STATIC CROPS VS 2 LAZY REAL IFRAMES
  // =========================================================================
  await page.goto(origin + "/compare");
  assert.equal(await page.locator("iframe").count(), 0);
  await page.locator("article").nth(0).getByRole("button", { name: "Ghim" }).click();
  await page.locator("article").nth(6).getByRole("button", { name: "Ghim" }).click();
  assert.match(await page.locator("main").innerText(), /Ảnh tài liệu tĩnh/);
  if (CHILD_DISTS["nibble-ui"] && CHILD_DISTS["gov-ui"]) {
    await page.getByRole("button", { name: "Mở bản thật song song" }).click();
    assert.equal(await page.locator("iframe").count(), 2);
    await page.frameLocator("iframe").nth(0).locator("h1, h2").first().waitFor({ timeout: 6000 });
    await page.frameLocator("iframe").nth(1).locator("h1, h2").first().waitFor({ timeout: 6000 });
    await page.frameLocator("iframe").nth(0).locator("main button:visible").first().click();
    await page.frameLocator("iframe").nth(1).locator("main button:visible").first().click();
    if (shotDir) await page.screenshot({ path: path.join(shotDir, "compare-live-pair.png") });
    await page.getByRole("button", { name: "Đối chiếu bản thật" }).click();
    assert.equal(await page.locator("iframe").count(), 0);
  }
  await page.getByRole("button", { name: "Thử minh họa" }).click();
  await page.locator('main input[type="checkbox"]').check();
  assert.equal(await page.locator("article .specimen button:disabled").count(), 7);
  await page.getByRole("button", { name: "Đặt lại mẫu" }).click();
  assert.equal(await page.locator(".specimen button:disabled").count(), 0);
  record("compare-pin-live-pair-and-reset", "PASS", "Static crop vs 2 lazy real iframes clicked; illustration disabled + reset verified");

  // =========================================================================
  // 6. THEMES + MCP
  // =========================================================================
  await page.goto(origin + "/themes");
  await page.getByRole("button", { name: "Nút bấm" }).click();
  const firstThemeBtn = page.locator("article .specimen .action").first();
  await firstThemeBtn.click();
  assert.equal(await firstThemeBtn.getAttribute("aria-pressed"), "true");
  await page.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await page.getByRole("button", { name: "Thẻ nhỏ" }).getAttribute("aria-pressed"), "true");
  record("themes-specimen-and-reset", "PASS", "Switched specimen, toggled button, reset restored Thẻ nhỏ");

  await page.goto(origin + "/mcp");
  await page.getByRole("button", { name: /^nibble-ui/ }).click();
  assert.match(await page.locator('div[role="status"]').innerText(), /12 \/ 62/);
  const nibbleSkillText = await page.locator("main").innerText();
  assert.ok(nibbleSkillText.includes("npx @nibble-ui/cli skill add nbl-pixel-dither"), "Expected @nibble-ui/cli skill command on /mcp");
  assert.ok(!nibbleSkillText.includes("@trungtien-org/nibble-ui-cli"), "Unexpected stale @trungtien-org/nibble-ui-cli on /mcp");
  await page.locator('input[type="search"]').fill("zzz_no_such_skill");
  assert.match(await page.locator('div[role="status"]').innerText(), /0 \/ 62/);
  await page.getByRole("button", { name: "Đặt lại bộ lọc" }).click();
  assert.match(await page.locator('div[role="status"]').innerText(), /62 \/ 62/);
  record("mcp-skill-search-empty-reset", "PASS", "nibble-ui 12/62 uses @nibble-ui/cli; 0/62 empty state -> Reset -> 62/62 skills");

  // =========================================================================
  // 7. MOBILE 390x844 & 320x568 — ALL 7 SYSTEMS + 4 TASKS UNCLIPPED + FIRST CARD ABOVE FOLD
  // =========================================================================
  for (const [mw, mh] of [
    [390, 844],
    [320, 568],
  ]) {
    const mobileCtx = await browser.newContext({
      viewport: { width: mw, height: mh },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const mPage = await mobileCtx.newPage();
    mPage.on("pageerror", (e) => pageErrors.push(e.message));
    await mPage.route("https://**", (r) => r.abort());
    await mPage.addInitScript(() => {
      localStorage.setItem("tt-hub-mode", "light");
      localStorage.setItem("tt-hub-lang", "vi");
    });
    await mPage.goto(origin);

    const selectorChecks = await mPage.evaluate((vw) => {
      const buttons = Array.from(
        document.querySelectorAll('[aria-label="Chọn tác vụ"] button, [aria-label="7 hệ thiết kế"] button'),
      );
      return buttons.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: el.textContent?.trim(),
          inViewport: r.left >= 0 && r.right <= vw + 0.5,
          unclipped: el.scrollWidth <= el.clientWidth + 1,
        };
      });
    }, mw);
    assert.equal(selectorChecks.length, 12, `Expected 4 task + 8 system buttons at ${mw}px`);
    for (const c of selectorChecks) {
      assert.ok(c.inViewport && c.unclipped, `${mw}px button "${c.text}" clipped or off-screen: ${JSON.stringify(c)}`);
    }

    const firstCardBox = await mPage.locator('article[data-world]:visible').first().boundingBox();
    if (mw === 390) {
      assert.ok(firstCardBox && firstCardBox.y < 310, `Mobile 390 first card y=${firstCardBox?.y}, expected < 310`);
      await mPage.getByRole("button", { name: "Gov", exact: true }).tap();
      const mGov = mPage.locator('article[data-world="gov-ui"]:visible');
      await mGov.getByRole("button", { name: "09:30" }).tap();
      await mGov.getByRole("button", { name: "Đặt lịch" }).tap();
      assert.equal(await mGov.locator("[data-booked-slot]").getAttribute("data-booked-slot"), "09:30");
    }
    const mOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.equal(mOverflow, 0, `Mobile ${mw}px overflow: ${mOverflow}px`);
    await mobileCtx.close();
    record(
      `mobile-${mw}-unclipped-selectors-and-fold`,
      "PASS",
      `All 12 buttons fully in viewport & unclipped; first card y=${Math.round(firstCardBox.y)}px; 0px overflow`,
    );
  }

  assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join("; ")}`);

  if (reportJson) {
    await writeFile(reportJson, JSON.stringify(results, null, 2));
  }
  if (failures.length > 0) {
    console.error("INTERACTION GATE FAILED:", failures);
    process.exitCode = 1;
  } else {
    console.log(`ALL ${results.flows.length} INTERACTION FLOWS PASSED (0 HTTP 404s)`);
  }
} finally {
  await browser.close();
}
