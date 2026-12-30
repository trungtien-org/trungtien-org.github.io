// Playwright single-line button wrapping regression verifier for Motifa Hub.
// Tests 320 / 390 / 640 / 768 viewports across VI & EN, both default and fallback fonts.
// Verifies genuine 1-line text (Range.getClientRects().length === 1), unshrunk font size,
// unclipped overflow, real click & keyboard activation, and saves PNG evidence.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const origin = process.argv[2] || "http://127.0.0.1:4790";
const shotDir = process.argv[3];
const reportPath = process.argv[4];
if (shotDir) await mkdir(shotDir, { recursive: true });

const MATRIX = [
  { width: 320, height: 568, lang: "vi", fontMode: "default" },
  { width: 320, height: 568, lang: "en", fontMode: "fallback" },
  { width: 390, height: 844, lang: "vi", fontMode: "default", snapModal: "modal-390-vi.png" },
  { width: 390, height: 844, lang: "vi", fontMode: "fallback", snapModal: "modal-390-vi-fallback.png" },
  { width: 390, height: 844, lang: "en", fontMode: "default" },
  { width: 640, height: 800, lang: "vi", fontMode: "default", snapHome: "home-640-vi.png" },
  { width: 640, height: 800, lang: "en", fontMode: "default", snapHome: "home-640-en.png" },
  { width: 640, height: 800, lang: "vi", fontMode: "fallback", snapHome: "home-640-vi-fallback.png" },
  { width: 640, height: 800, lang: "en", fontMode: "fallback" },
  { width: 768, height: 1024, lang: "vi", fontMode: "default" },
  { width: 768, height: 1024, lang: "en", fontMode: "fallback" },
];

async function measureButtonSingleLine(locator) {
  return locator.evaluate((btn) => {
    const cs = getComputedStyle(btn);
    const btnRect = btn.getBoundingClientRect();
    const walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
    const lineRects = [];
    let text = "";
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent || !node.textContent.trim()) continue;
      text += node.textContent.trim();
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of Array.from(range.getClientRects())) {
        if (r.width > 0 && r.height > 0) {
          lineRects.push({ top: Math.round(r.top), height: Math.round(r.height), width: Math.round(r.width) });
        }
      }
    }
    // Distinct visual line tops (within 2px tolerance)
    const distinctLines = [];
    for (const r of lineRects) {
      if (!distinctLines.some((y) => Math.abs(y - r.top) <= 2)) distinctLines.push(r.top);
    }
    return {
      text,
      fontSize: parseFloat(cs.fontSize),
      fontFamily: cs.fontFamily,
      overflowX: cs.overflowX,
      whiteSpace: cs.whiteSpace,
      clientWidth: btn.clientWidth,
      scrollWidth: btn.scrollWidth,
      rect: {
        left: Math.round(btnRect.left),
        right: Math.round(btnRect.right),
        width: Math.round(btnRect.width),
        height: Math.round(btnRect.height),
      },
      rangeRectCount: lineRects.length,
      lineCount: distinctLines.length,
    };
  });
}

function assertSingleLineMetrics(metrics, label) {
  assert.ok(metrics.text.length > 0, `${label}: empty button text`);
  assert.equal(metrics.lineCount, 1, `${label}: wrapped onto ${metrics.lineCount} lines (${JSON.stringify(metrics)})`);
  assert.equal(
    metrics.rangeRectCount,
    1,
    `${label}: expected 1 text client rect, got ${metrics.rangeRectCount} (${JSON.stringify(metrics)})`,
  );
  assert.ok(
    metrics.fontSize >= 13,
    `${label}: font size shrunk to ${metrics.fontSize}px (expected >= 13px)`,
  );
  assert.notEqual(metrics.overflowX, "hidden", `${label}: overflow-x must not hide text`);
  assert.ok(
    metrics.scrollWidth <= metrics.clientWidth + 1,
    `${label}: text clipped inside button (scrollWidth=${metrics.scrollWidth} > clientWidth=${metrics.clientWidth})`,
  );
}

const log = [];
const browser = await chromium.launch({
  args: ["--host-resolver-rules=MAP trungtien-org.github.io 127.0.0.1"],
});

try {
  for (const cfg of MATRIX) {
    const tag = `${cfg.width}x${cfg.height}-${cfg.lang}-${cfg.fontMode}`;
    const page = await browser.newPage({
      viewport: { width: cfg.width, height: cfg.height },
      reducedMotion: "reduce",
    });
    const pageErrors = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (url.startsWith("https://")) return route.abort();
      if (cfg.fontMode === "fallback" && /\.(woff2?|ttf|otf)(\?|$)/i.test(url)) {
        return route.abort();
      }
      return route.continue();
    });
    await page.addInitScript(
      ({ lang }) => {
        if (window !== window.top) return;
        localStorage.setItem("tt-hub-mode", "light");
        localStorage.setItem("tt-hub-lang", lang);
      },
      { lang: cfg.lang },
    );
    page.setDefaultTimeout(7000);

    const applyFallbackFont = async () => {
      if (cfg.fontMode !== "fallback") return;
      await page.addStyleTag({
        content:
          'html, body, button, input, select, a, p, h1, h2, h3, span { font-family: "DejaVu Sans", Arial, sans-serif !important; }',
      });
    };

    // 1. Home real-crops Button / Input toggle
    await page.goto(origin + "/");
    await applyFallbackFont();
    const cropsSection = page.locator('section[aria-labelledby="real-crops-heading"]');
    await cropsSection.scrollIntoViewIfNeeded();
    const buttonToggle = cropsSection.getByRole("button", { name: /^button$/i });
    const inputToggle = cropsSection.getByRole("button", { name: /^input$/i });

    const btnMetrics = await measureButtonSingleLine(buttonToggle);
    const inpMetrics = await measureButtonSingleLine(inputToggle);
    assertSingleLineMetrics(btnMetrics, `${tag} Home Button toggle`);
    assertSingleLineMetrics(inpMetrics, `${tag} Home Input toggle`);

    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.equal(homeOverflow, 0, `${tag} Home horizontal overflow: ${homeOverflow}px`);

    if (shotDir && cfg.snapHome) {
      await cropsSection.locator("h2").scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(shotDir, cfg.snapHome) });
    }

    // Verify click & keyboard activation mutate real state + crop image src
    assert.equal(await buttonToggle.getAttribute("aria-pressed"), "true");
    assert.match((await cropsSection.locator("img").first().getAttribute("src")) || "", /\/button\.png$/);
    await inputToggle.click();
    assert.equal(await inputToggle.getAttribute("aria-pressed"), "true");
    assert.match((await cropsSection.locator("img").first().getAttribute("src")) || "", /\/input\.png$/);
    await buttonToggle.focus();
    await page.keyboard.press("Enter");
    assert.equal(await buttonToggle.getAttribute("aria-pressed"), "true");
    assert.match((await cropsSection.locator("img").first().getAttribute("src")) || "", /\/button\.png$/);

    // 2. Explore modal Đóng / Close button
    await page.goto(origin + "/explore?q=Button&lib=nibble-ui&group=ui");
    await applyFallbackFont();
    const tryBtn = page.locator("article button", { hasText: /Thử ngay|Try live/ }).first();
    await tryBtn.click();
    const dialog = page.locator("dialog[open]");
    await dialog.waitFor();
    const closeBtn = dialog.getByRole("button", { name: /^(Đóng|Close)$/ });
    const closeMetrics = await measureButtonSingleLine(closeBtn);
    assertSingleLineMetrics(closeMetrics, `${tag} Explore modal Close button`);

    const dialogRect = await dialog.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) };
    });
    assert.ok(
      closeMetrics.rect.right <= dialogRect.right + 1,
      `${tag} Close button overflows dialog right edge (${closeMetrics.rect.right} > ${dialogRect.right})`,
    );

    if (shotDir && cfg.snapModal) {
      await page.screenshot({ path: join(shotDir, cfg.snapModal) });
    }

    // Test keyboard activation on fallback runs, click on default runs
    if (cfg.fontMode === "fallback") {
      await closeBtn.focus();
      await page.keyboard.press("Enter");
    } else {
      await closeBtn.click();
    }
    await dialog.waitFor({ state: "detached" });
    await page.locator("iframe").waitFor({ state: "detached" });

    const exploreOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.equal(exploreOverflow, 0, `${tag} Explore horizontal overflow: ${exploreOverflow}px`);
    assert.deepEqual(pageErrors, [], `${tag} page errors: ${pageErrors.join("; ")}`);

    log.push({
      tag,
      homeOverflow,
      exploreOverflow,
      homeButton: btnMetrics,
      homeInput: inpMetrics,
      exploreClose: closeMetrics,
      status: "PASS",
    });
    console.log(
      `[PASS] ${tag} | Button(${btnMetrics.lineCount}L,${btnMetrics.fontSize}px) Input(${inpMetrics.lineCount}L,${inpMetrics.fontSize}px) Close(${closeMetrics.lineCount}L,${closeMetrics.fontSize}px)`,
    );
    await page.close();
  }

  if (reportPath) {
    await writeFile(reportPath, JSON.stringify({ checkedAt: new Date().toISOString(), cases: log }, null, 2));
  }
  console.log(`WRAPPING_CHECK_PASS: ${log.length}/${MATRIX.length} matrix cases passed.`);
} finally {
  await browser.close();
}
