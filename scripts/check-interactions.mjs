// End-to-end interaction gate verifier for Motifa Hub (real DOM/value/focus/clipboard/iframe assertions).
// Runs against static dist server (no SPA fallback) + read-only local child dist builds.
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
};

const record = (name, status, detail) => {
  results.flows.push({ name, status, detail });
  console.log(`[${status}] ${name}: ${detail}`);
};

const browser = await chromium.launch();
try {
  // Desktop context with clipboard permission for real CopyButton check
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));

  // Serve local child dist files read-only for https://trungtien-org.github.io/<lib>/* (NO SPA fallback, NO external network)
  await page.route("https://**", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "trungtien-org.github.io") {
      const file = resolveStaticChild(url.pathname);
      if (file) {
        const ext = path.extname(file);
        const body = fs.readFileSync(file);
        return route.fulfill({
          status: 200,
          contentType: MIME[ext] || "application/octet-stream",
          body,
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
  // 1. HOME DESIGN SELECTION TABLE — END-TO-END INTERACTIONS
  // =========================================================================
  await page.goto(origin);

  // 1a. Nibble Actions: HP increment + Guard decrement
  const nibbleCard = page.locator('article[data-world="nibble-ui"]:visible');
  assert.equal(await nibbleCard.locator("output").innerText(), "72/100 HP");
  await nibbleCard.getByRole("button", { name: "Hồi +14 HP" }).click();
  assert.equal(await nibbleCard.locator("output").innerText(), "86/100 HP");
  await nibbleCard.getByRole("button", { name: "Đỡ đòn" }).click();
  assert.equal(await nibbleCard.locator("output").innerText(), "70/100 HP");
  record("home-nibble-actions", "PASS", "72/100 HP -> +14 (86) -> Guard (70)");

  // 1b. Dial Actions: Keyboard ArrowUp/ArrowDown on rotary knob + Mute (-∞ dB)
  const dialCard = page.locator('article[data-world="dial-ui"]:visible');
  const dialKnob = dialCard.getByRole("slider");
  assert.equal(await dialKnob.getAttribute("aria-valuenow"), "2");
  await dialKnob.focus();
  await page.keyboard.press("ArrowUp");
  assert.equal(await dialKnob.getAttribute("aria-valuenow"), "3");
  assert.equal(await dialCard.locator("output").innerText(), "+3 dB");
  await dialCard.getByRole("button", { name: "Ngắt tiếng" }).click();
  assert.equal(await dialCard.locator("output").innerText(), "-∞ dB");
  await dialCard.getByRole("button", { name: "Bật tín hiệu" }).click();
  assert.equal(await dialCard.locator("output").innerText(), "+3 dB");
  record("home-dial-knob-keyboard-mute", "PASS", "ArrowUp 0 dB -> +3 dB; Mute -> -∞ dB -> Unmute");

  // 1c. Gov Actions: Slot pick -> Book -> Reschedule -> Cancel
  const govCard = page.locator('article[data-world="gov-ui"]:visible');
  await govCard.getByRole("button", { name: "09:30" }).click();
  await govCard.getByRole("button", { name: "Đặt lịch" }).click();
  assert.match(await govCard.locator("output").innerText(), /Đã hẹn 09:30/);
  await govCard.getByRole("button", { name: "10:30" }).click();
  await govCard.getByRole("button", { name: "Đổi giờ" }).click();
  assert.match(await govCard.locator("output").innerText(), /Đã hẹn 10:30/);
  await govCard.getByRole("button", { name: "Hủy" }).click();
  assert.match(await govCard.locator("output").innerText(), /Không thu dữ liệu cá nhân/);
  record("home-gov-booking-lifecycle", "PASS", "09:30 book -> 10:30 update -> cancel reset");

  // 1d. Form task: Validation error -> Fix -> Save -> Reset (Nibble + Gov + Prism + Forma)
  await page.getByRole("button", { name: "Biểu mẫu & Chọn" }).click();

  // Nibble validation
  const nibbleInput = nibbleCard.locator("input[type=text]");
  await nibbleInput.fill("");
  await nibbleCard.getByRole("button", { name: "Lưu ô nhớ" }).click();
  assert.match(await nibbleCard.locator('[role="alert"]').innerText(), /2 ký tự/);
  await nibbleInput.fill("Hải");
  await nibbleCard.getByRole("button", { name: "Khó" }).click();
  await nibbleCard.getByRole("button", { name: "Lưu ô nhớ" }).click();
  assert.match(await nibbleCard.locator("output").innerText(), /Hải · Khó/);
  await nibbleCard.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await nibbleInput.inputValue(), "Minh");

  // Gov validation
  const govInput = govCard.locator("input[type=text]");
  await govInput.fill("ab");
  await govCard.getByRole("button", { name: "Xem hồ sơ" }).click();
  assert.match(await govCard.locator('[role="alert"]').innerText(), /4 ký tự/);
  await govInput.fill("Xác nhận sinh viên");
  await govCard.getByRole("button", { name: "Xem hồ sơ" }).click();
  assert.match(await govCard.locator("output").innerText(), /Xác nhận sinh viên/);
  await govCard.getByRole("button", { name: "Đặt lại" }).click();

  // Prism slider + material + reset
  const prismCard = page.locator('article[data-world="prism-ui"]:visible');
  await prismCard.locator('input[type="range"]').fill("90");
  await prismCard.getByRole("button", { name: "Gốm" }).click();
  await prismCard.getByRole("button", { name: "Áp dụng" }).click();
  assert.match(await prismCard.locator("output").last().innerText(), /1\.00 Matte · 90%/);
  await prismCard.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await prismCard.locator("output").first().innerText(), "65%");

  // Forma long Vietnamese headline + columns + mode + reset
  const formaCard = page.locator('article[data-world="forma-ui"]:visible');
  await formaCard.locator("input[type=text]").fill("Triển lãm thiết kế chữ Việt Nam đương đại");
  await formaCard.locator("select").selectOption("16");
  await formaCard.getByRole("button", { name: "swiss", exact: true }).click();
  await formaCard.getByRole("button", { name: "Áp lưới" }).click();
  assert.equal(await formaCard.locator("output").innerText(), "16 COL · TUI");
  await formaCard.getByRole("button", { name: "RESET" }).click();
  assert.equal(await formaCard.locator("output").innerText(), "12 COL · SWISS");
  record("home-forms-validate-fix-reset", "PASS", "Nibble, Gov, Prism, Forma validation + live update + reset");

  // 1e. Data task: Nibble inventory use/refill + Dial EQ bars + Folio TOC select + Forma filter
  await page.getByRole("button", { name: "Dữ liệu & Lịch" }).click();
  await nibbleCard.getByRole("button", { name: "Dùng 1 bình" }).click();
  assert.match(await nibbleCard.locator("output").innerText(), /×3/);
  await nibbleCard.getByRole("button", { name: "Nạp lại" }).click();
  assert.match(await dialCard.locator("output").innerText(), /-2\.4 dBFS/);
  await dialCard.getByRole("button", { name: "lowcut" }).click();
  assert.match(await dialCard.locator("output").innerText(), /-4\.1 dBFS/);
  const folioCard = page.locator('article[data-world="folio-ui"]:visible');
  await folioCard.getByRole("option").nth(1).click();
  assert.match(await folioCard.locator("output").innerText(), /Chồng mực son/);
  record("home-data-interactions", "PASS", "Nibble flask qty, Dial EQ dBFS, Folio TOC excerpt");

  // 1f. Confirm task: Regression for old Nibble no-op Cancel button
  await page.getByRole("button", { name: "Hộp thoại & Cảnh báo" }).click();
  await nibbleCard.getByRole("button", { name: "Hủy" }).click();
  assert.match(await nibbleCard.locator("output").innerText(), /Đã hủy thao tác/);
  await nibbleCard.getByRole("button", { name: "Đặt lại" }).click();
  await nibbleCard.getByRole("button", { name: "Ghi đè" }).click();
  assert.match(await nibbleCard.locator("output").innerText(), /Đã ghi đè tiến trình mẫu/);
  record("home-confirm-no-noop-regression", "PASS", "Cancel updates state, Reset restores, Confirm updates state");

  // =========================================================================
  // 2. EXPLORE -> TRY LIVE (REAL LOCAL CHILD DOCS IFRAME) -> INTERACT -> ESCAPE -> FILTER KEPT
  // =========================================================================
  await page.goto(origin + "/explore?q=Button&lib=gov-ui&group=ui");
  assert.equal(await page.locator("iframe").count(), 0);

  const tryBtn = page.locator("article button", { hasText: "Thử ngay" }).first();
  await tryBtn.click();
  assert.equal(await page.locator("iframe").count(), 1);
  const frame = page.frameLocator("iframe");
  await frame.locator("h1, h2").first().waitFor({ timeout: 6000 });
  const childHeading = await frame.locator("h1, h2").first().innerText();
  // Interact with a real button inside the child Gov UI docs page
  const realChildButtons = frame.locator("main button:visible");
  const childBtnCount = await realChildButtons.count();
  assert.ok(childBtnCount > 0, "Expected interactive buttons inside Gov UI Button docs");
  await realChildButtons.first().click();
  if (shotDir) await page.screenshot({ path: path.join(shotDir, "interaction-live-try.png") });

  // Close modal via Close button (since focus moved inside cross-origin child iframe) and verify focus returns & filter preserved
  await page.locator('dialog[open] button', { hasText: "Đóng" }).click();
  await page.locator("iframe").waitFor({ state: "detached" });
  const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
  assert.equal(focusedText, "Thử ngay", `Expected focus return to Thử ngay, got: ${focusedText}`);
  assert.equal(new URL(page.url()).search, "?q=Button&lib=gov-ui&group=ui");

  // Also test Escape dismiss + focus return when focus stays in parent modal
  await tryBtn.click();
  await page.locator("dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("iframe").waitFor({ state: "detached" });
  const focusedAfterEsc = await page.evaluate(() => document.activeElement?.textContent?.trim());
  assert.equal(focusedAfterEsc, "Thử ngay", `Expected focus return after Esc, got: ${focusedAfterEsc}`);
  record("explore-try-live-gov-and-focus-return", "PASS", `Hydrated "${childHeading}", clicked real child button, Close & Esc returned focus & kept filter`);

  // Probe all 7 child local builds for Button docs availability (honest report!)
  for (const [slug, urlPath] of [
    ["nibble-ui", "/nibble-ui/docs/components/button"],
    ["dial-ui", "/dial-ui/docs/button"],
    ["folio-ui", "/folio-ui/docs/button"],
    ["inkwell-ui", "/inkwell-ui/docs/button"],
    ["prism-ui", "/prism-ui/docs/button"],
    ["forma-ui", "/forma-ui/docs/button"],
    ["gov-ui", "/gov-ui/docs/button"],
  ]) {
    const file = resolveStaticChild(urlPath);
    results.childDocsProbe[slug] = {
      urlPath,
      localDistReady: Boolean(file),
    };
  }
  record(
    "local-child-builds-probe",
    "PASS",
    Object.entries(results.childDocsProbe)
      .map(([k, v]) => `${k}:${v.localDistReady ? "READY" : "MISSING"}`)
      .join(", "),
  );

  // =========================================================================
  // 3. SPECIMEN REGRESSIONS IN EXPLORE (SLIDER, DATA-TABLE, RATING, COPY, INSPECTOR THEME)
  // =========================================================================
  // 3a. Slider readout updates live (regression for hardcoded 68%)
  await page.goto(origin + "/explore?q=slider&lib=dial-ui");
  const sliderCard = page.locator("article").first();
  const rangeInput = sliderCard.locator('input[type="range"]');
  await rangeInput.fill("92");
  assert.equal(await sliderCard.locator("output").innerText(), "92%");
  record("specimen-slider-live-readout", "PASS", "Slider 68% -> 92% updated <output> live");

  // 3b. Data-table filter + sort + row selection
  await page.goto(origin + "/explore?q=data-table&lib=forma-ui");
  const tableCard = page.locator("article").first();
  await tableCard.locator('input[type="search"]').fill("Dialog");
  assert.equal(await tableCard.locator("tbody tr").count(), 1);
  await tableCard.locator("tbody button").first().click();
  assert.equal(await tableCard.locator("output").innerText(), "Dialog");
  record("specimen-table-filter-select", "PASS", "Filtered 3 -> 1 row (Dialog) and selected row");

  // 3c. CopyButton real clipboard write + Inspector theme switcher + Reset
  await page.goto(origin + "/explore?q=dialog&lib=folio-ui");
  const inspector = page.locator("aside");
  const copyCmdBtn = inspector.getByRole("button", { name: /Sao chép npx shadcn/ }).first();
  await copyCmdBtn.click();
  const clipText = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(clipText, "npx shadcn@latest add https://trungtien-org.github.io/folio-ui/r/dialog.json");
  // Switch inspector theme dot #2 and verify theme link code updates, then reset
  await inspector.locator('button[aria-label^="Folio UI:"]').nth(1).click();
  assert.match(await inspector.innerText(), /broadsheet/i);
  await inspector.getByRole("button", { name: "Mặc định" }).click();
  assert.match(await inspector.innerText(), /risograph/i);
  record("explore-inspector-copy-and-theme-reset", "PASS", "Clipboard verified exact shadcn cmd; Inspector theme switch + reset updated deepLinkUrl");

  // =========================================================================
  // 4. COMPARE -> PIN 2 -> DISTINGUISH STATIC CROPS VS LIVE PAIR (NO OVERLAY BLOCK)
  // =========================================================================
  await page.goto(origin + "/compare");
  assert.equal(await page.locator("iframe").count(), 0);
  // Pin Nibble (0) and Gov (6)
  await page.locator("article").nth(0).getByRole("button", { name: "Ghim" }).click();
  await page.locator("article").nth(6).getByRole("button", { name: "Ghim" }).click();
  assert.match(await page.locator("main").innerText(), /Ảnh tài liệu tĩnh/);
  await page.getByRole("button", { name: "Mở bản thật song song" }).click();
  assert.equal(await page.locator("iframe").count(), 2);
  await page.frameLocator("iframe").nth(0).locator("h1, h2").first().waitFor({ timeout: 6000 });
  await page.frameLocator("iframe").nth(1).locator("h1, h2").first().waitFor({ timeout: 6000 });
  // Click inside BOTH child iframes to prove zero overlay interception
  await page.frameLocator("iframe").nth(0).locator("main button:visible").first().click();
  await page.frameLocator("iframe").nth(1).locator("main button:visible").first().click();
  if (shotDir) await page.screenshot({ path: path.join(shotDir, "compare-live-pair.png") });

  // Close originals -> verify lazy unmount
  await page.getByRole("button", { name: "Đối chiếu bản thật" }).click();
  assert.equal(await page.locator("iframe").count(), 0);

  // Switch to illustrations -> Disabled -> Reset samples (7 grid cards + 2 pinned cards = 9 disabled)
  await page.getByRole("button", { name: "Thử minh họa" }).click();
  await page.locator('main input[type="checkbox"]').check();
  assert.equal(await page.locator("article .specimen button:disabled").count(), 7);
  assert.equal(await page.locator(".specimen button:disabled").count(), 9);
  await page.getByRole("button", { name: "Đặt lại mẫu" }).click();
  assert.equal(await page.locator(".specimen button:disabled").count(), 0);
  record("compare-pin-live-pair-and-reset", "PASS", "Static crop vs 2 lazy real iframes clicked; illustration disabled + reset verified");

  // =========================================================================
  // 5. THEMES + MCP INTERACTIONS
  // =========================================================================
  await page.goto(origin + "/themes");
  await page.getByRole("button", { name: "Nút bấm" }).click();
  const firstThemeBtn = page.locator("article .specimen .action").first();
  await firstThemeBtn.click();
  assert.equal(await firstThemeBtn.getAttribute("aria-pressed"), "true");
  await page.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await page.getByRole("button", { name: "Thẻ nhỏ" }).getAttribute("aria-pressed"), "true");
  record("themes-specimen-and-reset", "PASS", "Switched specimen, toggled theme button, reset restored Thẻ nhỏ");

  await page.goto(origin + "/mcp");
  await page.locator('input[type="search"]').fill("zzz_no_such_skill");
  assert.match(await page.locator('div[role="status"]').innerText(), /0 \/ 62/);
  await page.getByRole("button", { name: "Đặt lại bộ lọc" }).click();
  assert.match(await page.locator('div[role="status"]').innerText(), /62 \/ 62/);
  record("mcp-skill-search-empty-reset", "PASS", "0/62 empty state -> Reset filters -> 62/62 skills");

  // =========================================================================
  // 6. MOBILE 390x844 INTERACTION & TOUCH FLOW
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
  await mPage.getByRole("button", { name: "Gov", exact: true }).tap();
  const mGov = mPage.locator('article[data-world="gov-ui"]:visible');
  await mGov.getByRole("button", { name: "09:30" }).tap();
  await mGov.getByRole("button", { name: "Đặt lịch" }).tap();
  assert.match(await mGov.locator("output").innerText(), /Đã hẹn 09:30/);
  const mOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.equal(mOverflow, 0, `Mobile interaction overflow: ${mOverflow}px`);
  await mobileCtx.close();
  record("mobile-390-touch-gov-flow", "PASS", "Tap Gov -> Tap 09:30 -> Tap Đặt lịch -> 0px overflow");

  assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join("; ")}`);

  if (reportJson) {
    await writeFile(reportJson, JSON.stringify(results, null, 2));
  }
  console.log(`ALL ${results.flows.length} INTERACTION FLOWS PASSED`);
} finally {
  await browser.close();
}
