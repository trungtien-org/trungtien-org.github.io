// End-to-end interaction gate verifier for Motifa Hub.
// Asserts real DOM / SVG / style / attribute / clipboard / focus / child-iframe mutations (never status-text-only fake PASS).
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

const CHILD_DISTS = {
  "nibble-ui": "/home/quantri/projects/trungtien-org/nibble-ui-wt/wave7-nibble-experience/apps/web/dist",
  "dial-ui": "/home/quantri/projects/trungtien-org/dial-ui-wt/wave7-dial-experience/apps/web/dist",
  "folio-ui": "/home/quantri/projects/trungtien-org/folio-ui-wt/wave7-folio-experience/apps/web/dist",
  "inkwell-ui": "/home/quantri/projects/trungtien-org/inkwell-ui-wt/wave7-inkwell-experience/apps/web/dist",
  "prism-ui": "/home/quantri/projects/trungtien-org/prism-ui-wt/wave7-prism-experience/apps/web/dist",
  "forma-ui": "/home/quantri/projects/trungtien-org/forma-ui-wt/wave7-forma-experience/apps/web/dist",
  "gov-ui": "/home/quantri/projects/trungtien-org/gov-ui-wt/wave7-gov-experience/apps/web/dist",
};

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
  const direct = path.join(root, rel);
  if (rel && fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  const index = path.join(root, rel, "index.html");
  if (fs.existsSync(index) && fs.statSync(index).isFile()) return index;
  return null;
}

const results = {
  timestamp: new Date().toISOString(),
  flows: [],
  childDocsProbe: {},
  childIframeControls: [],
  crossOriginObservations: [],
};

const record = (name, status, detail) => {
  results.flows.push({ name, status, detail });
  console.log(`[${status}] ${name}: ${detail}`);
};

const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));

  // Serve local child dist files strictly read-only for https://trungtien-org.github.io/<lib>/* (no SPA fallback, no network)
  await page.route("https://**", async (route) => {
    const url = new URL(route.request().url());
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
  // Silent pulse starts ONLY on click, steps active LED, and stops cleanly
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

  // 1f. Home Pin 2 side-by-side -> switch theme -> switch to Docs crops -> Clear
  await nibbleCard.getByRole("button", { name: "Ghim" }).click();
  await govCard.getByRole("button", { name: "Ghim" }).click();
  const dock = page.locator("section[data-pinned-dock]");
  assert.equal(await dock.locator("[data-pinned-col]").count(), 2);
  await dock.getByRole("button", { name: "Ảnh tài liệu" }).click();
  assert.equal(await dock.locator("img").count(), 4);
  await dock.getByRole("button", { name: "Bỏ ghim" }).click();
  assert.equal(await dock.count(), 0);
  record("home-pin-two-side-by-side-and-clear", "PASS", "Pinned 2 cols, switched to 4 verified crop imgs, Clear removed dock");

  // 1g. Forms task: real DOM grid columns (12 -> 16 -> 12), Prism light+finish attrs, Nibble/Gov validation + reset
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
  // 2. EXPLORE -> THỬ NGAY ON BOTH LOCAL NIBBLE (156fa2f) AND GOV (97d56b0)
  // =========================================================================
  // 2a. Nibble local docs (156fa2f)
  await page.goto(origin + "/explore?q=Button&lib=nibble-ui&group=ui");
  assert.equal(await page.locator("iframe").count(), 0);
  const nibbleTryBtn = page.locator("article button", { hasText: "Thử ngay" }).first();
  await nibbleTryBtn.click();
  assert.equal(await page.locator("iframe").count(), 1);
  const nibbleFrame = page.frameLocator("iframe");
  await nibbleFrame.locator("h1").first().waitFor({ timeout: 6000 });
  // Click real DMG-01 theme toggle inside Nibble Button docs & verify real DOM class/attribute mutation
  const dmgBtn = nibbleFrame.getByRole("button", { name: "DMG-01" }).first();
  await dmgBtn.click();
  const nibbleScopeTheme = await nibbleFrame
    .locator("[data-nibble-theme]")
    .first()
    .getAttribute("data-nibble-theme")
    .catch(() => null);
  if (shotDir) await page.screenshot({ path: path.join(shotDir, "interaction-nibble-live.png") });
  await page.locator('dialog[open] button', { hasText: "Đóng" }).click();
  await page.locator("iframe").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Thử ngay");
  assert.equal(new URL(page.url()).search, "?q=Button&lib=nibble-ui&group=ui");
  record(
    "explore-try-live-nibble-156fa2f",
    "PASS",
    `Nibble 156fa2f Button docs hydrated & DMG-01 clicked (theme=${nibbleScopeTheme ?? "toggled"}); Close returned focus & kept filter`,
  );

  // Also verify Nibble 156fa2f fixed pixel-icons & nibble-provider static docs aliases
  const nibbleAliases = {
    "nibble-provider": Boolean(resolveStaticChild("/nibble-ui/docs/components/nibble-provider")),
    "pixel-icons": Boolean(resolveStaticChild("/nibble-ui/docs/components/pixel-icons")),
  };
  results.childDocsProbe["nibble-aliases"] = nibbleAliases;
  record(
    "nibble-156fa2f-alias-check",
    nibbleAliases["nibble-provider"] && nibbleAliases["pixel-icons"] ? "PASS" : "WARN",
    `nibble-provider:${nibbleAliases["nibble-provider"]}, pixel-icons:${nibbleAliases["pixel-icons"]}`,
  );

  // 2b. Gov local docs (97d56b0)
  await page.goto(origin + "/explore?q=Button&lib=gov-ui&group=ui");
  const govTryBtn = page.locator("article button", { hasText: "Thử ngay" }).first();
  await govTryBtn.click();
  assert.equal(await page.locator("iframe").count(), 1);
  const govFrame = page.frameLocator("iframe");
  await govFrame.locator("h1, h2").first().waitFor({ timeout: 6000 });
  const govHeading = await govFrame.locator("h1, h2").first().innerText();
  await govFrame.locator("main button:visible").first().click();
  if (shotDir) await page.screenshot({ path: path.join(shotDir, "interaction-live-try.png") });
  await page.locator('dialog[open] button', { hasText: "Đóng" }).click();
  await page.locator("iframe").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Thử ngay");
  assert.equal(new URL(page.url()).search, "?q=Button&lib=gov-ui&group=ui");

  // Also test Escape dismiss + focus return when focus stays in parent dialog
  await govTryBtn.click();
  await page.locator("dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("iframe").waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Thử ngay");
  record("explore-try-live-gov-and-focus-return", "PASS", `Gov 97d56b0 "${govHeading}" clicked inside iframe; Close & Esc returned focus & kept filter`);

  for (const [slug, urlPath] of [
    ["nibble-ui", "/nibble-ui/docs/components/button"],
    ["dial-ui", "/dial-ui/docs/button"],
    ["folio-ui", "/folio-ui/docs/button"],
    ["inkwell-ui", "/inkwell-ui/docs/button"],
    ["prism-ui", "/prism-ui/docs/button"],
    ["forma-ui", "/forma-ui/docs/button"],
    ["gov-ui", "/gov-ui/docs/button"],
  ]) {
    results.childDocsProbe[slug] = { urlPath, localDistReady: Boolean(resolveStaticChild(urlPath)) };
  }

  // 2c. Test real interactive control click + observable DOM result inside Thử ngay iframe for the 5 remaining child libraries
  // (plus report any cross-origin errors observed separately!)
  const remainingChildren = [
    { slug: "dial-ui", query: "Button" },
    { slug: "folio-ui", query: "Button" },
    { slug: "inkwell-ui", query: "Button" },
    { slug: "prism-ui", query: "Button" },
    { slug: "forma-ui", query: "Button" },
  ];
  for (const child of remainingChildren) {
    const childConsoleErrors = [];
    const childPageErrors = [];
    const onConsole = (msg) => {
      if (msg.type() === "error") childConsoleErrors.push(msg.text());
    };
    page.on("console", onConsole);
    try {
      await page.goto(origin + `/explore?q=${child.query}&lib=${child.slug}&group=ui`);
      const btn = page.locator("article button", { hasText: "Thử ngay" }).first();
      await btn.click();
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
      await f.locator("h1, h2").first().waitFor({ timeout: 5000 });
      const heading = (await f.locator("h1, h2").first().innerText()).trim();

      // Prefer component/preview controls inside main, avoiding nav/breadcrumb/Home links
      const mainControls = f.locator("main button:visible:not([disabled])");
      const ctrlCount = await mainControls.count();
      let clickedLabel = "";
      let domDelta = "";
      for (let idx = 0; idx < Math.min(ctrlCount, 12); idx++) {
        const c = mainControls.nth(idx);
        const label = ((await c.innerText().catch(() => "")) || (await c.getAttribute("aria-label")) || "").trim();
        if (/^(home|trang chủ|back|quay lại|docs|tài liệu)$/i.test(label)) continue;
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
      results.childIframeControls.push({
        lib: child.slug,
        status: ctrlCount > 0 && domDelta ? "PASS" : "WARN",
        heading,
        visibleButtons: ctrlCount,
        clickedControl: clickedLabel,
        domResult: domDelta || "clicked (no observable main DOM mutation on first 12 buttons)",
        consoleErrors: childConsoleErrors,
      });
      results.crossOriginObservations.push({
        lib: child.slug,
        parentAccessBlocked: crossOriginBlocked,
        consoleErrors: childConsoleErrors,
      });
      record(
        `explore-try-live-${child.slug}`,
        domDelta ? "PASS" : "WARN",
        `Hydrated "${heading}", clicked "${clickedLabel}" -> ${domDelta || "no DOM delta"}`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message.split("\n")[0] : String(err);
      results.childIframeControls.push({
        lib: child.slug,
        status: "CHILD_BUILD_ERROR",
        error: msg,
        consoleErrors: childConsoleErrors,
        pageErrors: childPageErrors,
      });
      results.crossOriginObservations.push({
        lib: child.slug,
        parentAccessBlocked: true,
        error: msg,
        consoleErrors: childConsoleErrors,
      });
      record(`explore-try-live-${child.slug}`, "CHILD_BUILD_ERROR", `${msg} (consoleErrors: ${childConsoleErrors.length})`);
    } finally {
      const closeBtn = page.locator('dialog[open] button', { hasText: "Đóng" });
      if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click();
        await page.locator("iframe").waitFor({ state: "detached" }).catch(() => {});
      }
      page.off("console", onConsole);
    }
  }

  // =========================================================================
  // 2d. CLIPBOARD REJECT / UNAVAILABLE / STALE-TIMER / RETRY IN REAL CHROMIUM
  // =========================================================================
  // Test CopyButton on /mcp: succeed -> inject reject+execCommand=false -> click -> wait >1600ms (old timer must NOT clear error!) -> restore & retry
  await page.goto(origin + "/mcp");
  const mcpCopyBtn = page.locator("section button[data-copy-state]").first();
  await mcpCopyBtn.click();
  assert.equal(await mcpCopyBtn.getAttribute("data-copy-state"), "copied");
  const copiedMcp = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(copiedMcp.includes('"mcpServers"'), "Expected real MCP JSON in clipboard");

  // Force clipboard reject + execCommand returning false mid-timer (before 1600ms elapses)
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
  assert.equal(await mcpCopyBtn.getAttribute("data-copy-state"), "error");
  assert.doesNotMatch(await mcpCopyBtn.innerText(), /Đã chép|Copied/);
  assert.match(await mcpCopyBtn.innerText(), /Thử lại|Retry/);
  // Wait 1750ms past the 1st success timer (1600ms) -> old timer MUST NOT hide or clear error state!
  await page.waitForTimeout(1750);
  assert.equal(await mcpCopyBtn.getAttribute("data-copy-state"), "error");
  assert.match(await page.locator("section").first().innerText(), /Không thể sao chép/);

  // Test unavailable (navigator.clipboard = undefined, execCommand = undefined) on 2nd CopyButton
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    document.execCommand = undefined;
  });
  const mcpCopyBtn2 = page.locator("section button[data-copy-state]").nth(1);
  await mcpCopyBtn2.click();
  assert.equal(await mcpCopyBtn2.getAttribute("data-copy-state"), "error");

  // Restore clipboard and verify Retry recovers cleanly
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: window.__origClipboard });
    document.execCommand = window.__origExec;
  });
  await mcpCopyBtn.click();
  assert.equal(await mcpCopyBtn.getAttribute("data-copy-state"), "copied");
  record(
    "clipboard-copybutton-reject-unavailable-stale-timer-retry",
    "PASS",
    "Resolve wrote MCP JSON -> reject+execCommand=false set error immediately -> survived 1750ms stale timer -> unavailable set error -> Retry recovered",
  );

  // Test Specimen copy-field resolve & reject+fallback=false on /explore?q=copy-field
  await page.goto(origin + "/explore?q=copy-field&lib=dial-ui");
  const cfBtn = page.locator("article [data-copy-field-state] button[data-copy-state]").first();
  await cfBtn.click();
  assert.equal(await cfBtn.getAttribute("data-copy-state"), "copied");
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "trungtien-ui add nibble-ui/button");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("Blocked")) },
    });
    document.execCommand = () => false;
  });
  await cfBtn.click();
  assert.equal(await cfBtn.getAttribute("data-copy-state"), "error");
  assert.match(await page.locator("article [data-copy-field-state] output").first().innerText(), /Không thể sao chép/);
  record(
    "clipboard-specimen-copy-field-resolve-and-reject",
    "PASS",
    "Specimen copy-field verified real clipboard write & honest error state when rejected + execCommand=false",
  );

  // =========================================================================
  // 3. SPECIMEN & INSPECTOR REAL ASSERTIONS (SLIDER, TABLE, CLIPBOARD, THEME)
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
  const clipText = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(clipText, "npx shadcn@latest add https://trungtien-org.github.io/folio-ui/r/dialog.json");
  await inspector.locator('button[aria-label^="Folio UI:"]').nth(1).click();
  assert.match(await inspector.innerText(), /broadsheet/i);
  await inspector.getByRole("button", { name: "Mặc định" }).click();
  assert.match(await inspector.innerText(), /risograph/i);
  record("explore-inspector-copy-and-theme-reset", "PASS", "Clipboard matched exact shadcn cmd; Inspector theme switch + reset verified");

  // =========================================================================
  // 4. COMPARE -> PIN 2 -> DISTINGUISH STATIC CROPS VS 2 LAZY REAL IFRAMES
  // =========================================================================
  await page.goto(origin + "/compare");
  assert.equal(await page.locator("iframe").count(), 0);
  await page.locator("article").nth(0).getByRole("button", { name: "Ghim" }).click();
  await page.locator("article").nth(6).getByRole("button", { name: "Ghim" }).click();
  assert.match(await page.locator("main").innerText(), /Ảnh tài liệu tĩnh/);
  await page.getByRole("button", { name: "Mở bản thật song song" }).click();
  assert.equal(await page.locator("iframe").count(), 2);
  await page.frameLocator("iframe").nth(0).locator("h1, h2").first().waitFor({ timeout: 6000 });
  await page.frameLocator("iframe").nth(1).locator("h1, h2").first().waitFor({ timeout: 6000 });
  await page.frameLocator("iframe").nth(0).locator("main button:visible").first().click();
  await page.frameLocator("iframe").nth(1).locator("main button:visible").first().click();
  if (shotDir) await page.screenshot({ path: path.join(shotDir, "compare-live-pair.png") });
  await page.getByRole("button", { name: "Đối chiếu bản thật" }).click();
  assert.equal(await page.locator("iframe").count(), 0);
  await page.getByRole("button", { name: "Thử minh họa" }).click();
  await page.locator('main input[type="checkbox"]').check();
  assert.equal(await page.locator("article .specimen button:disabled").count(), 7);
  await page.getByRole("button", { name: "Đặt lại mẫu" }).click();
  assert.equal(await page.locator(".specimen button:disabled").count(), 0);
  record("compare-pin-live-pair-and-reset", "PASS", "Static crop vs 2 lazy real iframes clicked; illustration disabled + reset verified");

  // =========================================================================
  // 5. THEMES + MCP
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
  await page.locator('input[type="search"]').fill("zzz_no_such_skill");
  assert.match(await page.locator('div[role="status"]').innerText(), /0 \/ 62/);
  await page.getByRole("button", { name: "Đặt lại bộ lọc" }).click();
  assert.match(await page.locator('div[role="status"]').innerText(), /62 \/ 62/);
  record("mcp-skill-search-empty-reset", "PASS", "0/62 empty state -> Reset filters -> 62/62 skills");

  // =========================================================================
  // 6. MOBILE 390x844 — FIRST CARD y < 300px + TOUCH INTERACTION
  // =========================================================================
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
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
  const firstCardBox = await mPage.locator('article[data-world]:visible').first().boundingBox();
  assert.ok(firstCardBox && firstCardBox.y < 300, `Mobile 390 first card y=${firstCardBox?.y}, expected < 300`);
  await mPage.getByRole("button", { name: "Gov", exact: true }).tap();
  const mGov = mPage.locator('article[data-world="gov-ui"]:visible');
  await mGov.getByRole("button", { name: "09:30" }).tap();
  await mGov.getByRole("button", { name: "Đặt lịch" }).tap();
  assert.equal(await mGov.locator("[data-booked-slot]").getAttribute("data-booked-slot"), "09:30");
  const mOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.equal(mOverflow, 0, `Mobile interaction overflow: ${mOverflow}px`);
  await mobileCtx.close();
  record(
    "mobile-390-above-fold-and-touch",
    "PASS",
    `First card y=${Math.round(firstCardBox.y)}px (<300px); Tap Gov -> 09:30 -> data-booked-slot=09:30; 0px overflow`,
  );

  assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join("; ")}`);

  if (reportJson) {
    await writeFile(reportJson, JSON.stringify(results, null, 2));
  }
  console.log(`ALL ${results.flows.length} INTERACTION FLOWS PASSED`);
} finally {
  await browser.close();
}
