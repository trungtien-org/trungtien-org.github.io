// Run against a static dist server, never Vite's SPA fallback.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const origin = process.argv[2];
const out = process.argv[3];
if (out) await mkdir(out, { recursive: true });

const routes = {
  "/": /React/i,
  "/explore": /thành phần|components/i,
  "/compare": /so sánh|compare/i,
  "/themes": /35/,
  "/mcp": /MCP/,
};

const configs = [
  { width: 1440, height: 900, mode: "light", lang: "vi", tag: "desktop-light-vi" },
  { width: 1440, height: 900, mode: "dark", lang: "en", tag: "desktop-dark-en" },
  { width: 768, height: 1024, mode: "light", lang: "vi", tag: "tablet-light-vi" },
  { width: 390, height: 844, mode: "light", lang: "vi", tag: "mobile-light-vi" },
  { width: 390, height: 844, mode: "dark", lang: "en", tag: "mobile-dark-en" },
  { width: 320, height: 568, mode: "dark", lang: "vi", tag: "small-dark-vi" },
];

const browser = await chromium.launch();
try {
  // Verify real HTTP 404 on unknown routes & child library subpaths (no SPA fallback)
  for (const path of ["/unknown", "/explore/invalid", "/nibble-ui/docs/components/button", "/gov-ui/docs/button"]) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }

  for (const cfg of configs) {
    const page = await browser.newPage({
      viewport: { width: cfg.width, height: cfg.height },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("https://**", (r) => r.abort());
    await page.addInitScript(
      ({ mode, lang }) => {
        localStorage.setItem("tt-hub-mode", mode);
        localStorage.setItem("tt-hub-lang", lang);
      },
      { mode: cfg.mode, lang: cfg.lang },
    );
    page.setDefaultTimeout(7000);

    const checkOverflow = async (label) => {
      await page.locator("main img").evaluateAll((images) =>
        Promise.all(
          images
            .filter((image) => {
              const rect = image.getBoundingClientRect();
              return rect.top < innerHeight && rect.bottom > 0 && rect.width > 0;
            })
            .map((image) => image.decode().catch(() => {})),
        ),
      );
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.equal(overflow, 0, `${cfg.width}x${cfg.height} ${label}: horizontal overflow ${overflow}px`);
    };

    const snap = async (filename, fullPage = false) => {
      if (!out) return;
      await page.screenshot({ path: join(out, filename), fullPage });
    };

    for (const [path, heading] of Object.entries(routes)) {
      const url = origin + path + (path === "/explore" ? "?q=Button" : "");
      const response = await page.goto(url);
      assert.equal(response.status(), 200, url);
      assert.ok(
        (await response.text()).includes(
          `rel="canonical" href="https://trungtien-org.github.io${path}"`,
        ),
        `Missing canonical for ${path}`,
      );
      assert.equal((await page.reload()).status(), 200, `Reload failed for ${url}`);
      assert.match(await page.locator("main h1").innerText(), heading);
      await checkOverflow(path.slice(1) || "home");

      if (path === "/") {
        // Brand check: Motifa present in header
        assert.match(await page.locator("header").innerText(), /Motifa/);

        // Standard named captures
        if (cfg.tag === "desktop-light-vi") await snap("home-desktop.png");
        if (cfg.tag === "desktop-dark-en") await snap("home-dark-en.png");
        if (cfg.tag === "tablet-light-vi") await snap("home-tablet.png");
        if (cfg.tag === "mobile-light-vi") await snap("home-mobile.png");
        if (cfg.tag === "mobile-dark-en") await snap("home-mobile-dark-en.png");
        if (cfg.tag === "small-dark-vi") await snap("home-320.png");

        // Verify CountNote disclosure
        const note = page.locator("main details").first();
        assert.equal(await note.evaluate((el) => el.open), false);
        await note.locator("summary").click();
        assert.match(await note.innerText(), /provider/);
        await note.locator("summary").click();

        // Test task switching & pinning interaction on desktop
        if (cfg.width >= 768) {
          assert.equal(await page.locator('article[data-world]:visible').count(), 7);
          // Switch theme on Dial UI to Avionics (index 3)
          await page.locator('article[data-world="dial-ui"]:visible button[aria-label*="Avionics"]').click();
          // Switch task to Form & Input
          await page.locator('[aria-label*="tác vụ"], [aria-label*="task"]').locator("button").nth(1).click();
          // Pin Nibble UI and Gov UI
          await page.locator('article[data-world="nibble-ui"]:visible button', { hasText: /Ghim|Pin/ }).click();
          await page.locator('article[data-world="gov-ui"]:visible button', { hasText: /Ghim|Pin/ }).click();
          await checkOverflow("home-pinned");
          if (cfg.tag === "desktop-light-vi") {
            await page.evaluate(() => scrollTo(0, 0));
            await snap("interaction.png");
          }
          // Clear pins and switch back to Actions
          await page.getByRole("button", { name: /Bỏ ghim|Clear/ }).click();
          await page.locator('[aria-label*="tác vụ"], [aria-label*="task"]').locator("button").nth(0).click();
        } else {
          // Mobile: first preview card must appear well above y=300 on 390px
          if (cfg.width === 390) {
            const cardBox = await page.locator('article[data-world]:visible').first().boundingBox();
            assert.ok(cardBox && cardBox.y < 300, `Expected mobile first card y < 300, got ${cardBox?.y}`);
          }
          // Mobile: explicit switcher works cleanly (no auto-carousel)
          await page.getByRole("button", { name: "Dial", exact: true }).click();
          assert.equal(await page.locator('article[data-world="dial-ui"]:visible').count(), 1);
          await checkOverflow("home-mobile-switched");
        }
      } else if (path === "/explore") {
        // Navigate without query first for catalog overview capture on desktop-light-vi
        if (cfg.tag === "desktop-light-vi") {
          await page.goto(origin + "/explore");
          await checkOverflow("catalog");
          await snap("catalog.png");
          // Click Inspect on second visual item to capture detail inspector state
          const inspectBtns = page.locator("article button", { hasText: /Soi chi tiết|Inspect/ });
          if ((await inspectBtns.count()) > 1) {
            await inspectBtns.nth(1).click();
          }
          await snap("detail.png");
          await page.goto(url);
        }
        if (cfg.tag === "mobile-light-vi") {
          await snap("catalog-mobile.png");
        }

        assert.equal(await page.locator("article .snapshot img[loading=lazy]").count(), 7);
        const hrefs = await page
          .locator("article h2 a")
          .evaluateAll((nodes) => nodes.slice(0, 7).map((a) => a.href));
        assert.equal(new Set(hrefs).size, 7);
        assert.ok(hrefs.every((h) => h.endsWith("/button")));

        // Single lazy iframe modal open/close
        await page.locator("article button", { hasText: /Thử ngay|Try live/ }).first().click();
        assert.equal(await page.locator("iframe").count(), 1);
        await page.locator("dialog[open] button").first().click();
        await page.locator("iframe").waitFor({ state: "detached" });

        // Inline details disclosure
        await page.locator("article summary").first().click();
        assert.equal(await page.locator("article details[open] code:visible").count(), 2);
        assert.match(
          await page.locator("article details[open]").innerText(),
          /Wave 6|local build|bản dựng cục bộ/,
        );

        // Empty search + Reset
        await page.locator("main input[type=search]").first().fill("zzz_no_match");
        await checkOverflow("explore-empty");
        await page.getByRole("button", { name: /Đặt lại|Reset/ }).click();
        await page.locator("article").first().waitFor();
      } else if (path === "/compare") {
        if (cfg.tag === "desktop-light-vi") await snap("compare-desktop.png");
        if (cfg.tag === "mobile-light-vi") await snap("compare-mobile.png");

        assert.equal(await page.locator("article .snapshot img").count(), 7);
        const originals = page.getByRole("button", { name: /Đối chiếu bản thật|Compare originals/ });
        await originals.click();
        assert.equal(await page.locator("iframe").count(), 2);
        await originals.click();

        // Switch concept to Input
        await page.locator('[aria-label*="thành phần"], [aria-label*="concept"]').locator("button").nth(1).click();
        assert.equal(await page.locator("article .snapshot img").count(), 7);

        // Switch to illustrations
        await page.getByRole("button", { name: /Thử minh họa|Try illustrations/ }).click();
        for (const conceptBtn of await page.locator('[aria-label*="thành phần"], [aria-label*="concept"]').locator("button").all()) {
          await conceptBtn.click();
          assert.equal(await page.locator("article .specimen").count(), 7);
        }

        // Open dialog sample and press Escape
        await page.locator('[aria-label*="thành phần"], [aria-label*="concept"]').locator("button").nth(2).click();
        await page.locator(".specimen .action").first().click();
        await page.locator("dialog[open]").waitFor();
        await page.keyboard.press("Escape");
        await page.locator("dialog[open]").waitFor({ state: "detached" });

        // Test 5 themes per library + disabled checkbox
        for (const select of await page.locator("article select").all()) {
          assert.equal(await select.locator("option").count(), 5);
          await select.selectOption("2");
        }
        await page.locator('[aria-label*="thành phần"], [aria-label*="concept"]').locator("button").first().click();
        await page.locator("main input[type=checkbox]").check();
        assert.equal(await page.locator(".specimen button:disabled").count(), 7);
        await checkOverflow("compare-disabled");
      } else if (path === "/themes") {
        assert.equal(await page.locator("article a").count(), 35);
        if (cfg.tag === "desktop-light-vi") await snap("themes-desktop.png");
      } else if (path === "/mcp") {
        if (cfg.tag === "desktop-light-vi") await snap("mcp-desktop.png");
      }

      assert.equal(await page.locator("iframe").count(), 0);
    }

    // Navigation, history Back/Forward, and Ctrl+K command palette
    await page.goto(origin);
    await page.locator('main a[href="/explore"]:visible').first().click();
    await page.locator("main input[type=search]").first().fill("Button");
    await page.locator("main select").first().selectOption("dial-ui");
    await page.goBack();
    await page.waitForFunction(() => document.querySelector("main select")?.value === "all");
    await page.goForward();
    await page.waitForFunction(() => document.querySelector("main select")?.value === "dial-ui");

    await page.keyboard.press("Control+k");
    await page.locator("[role=dialog][data-state=open]").waitFor();
    if (cfg.tag === "desktop-light-vi") await snap("palette.png");
    await page.locator("[role=combobox]").last().fill("Button");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await page.locator("[role=dialog][data-state=open]").waitFor({ state: "detached" });

    assert.deepEqual(errors, [], `Page errors on ${cfg.tag}: ${errors.join("; ")}`);
    console.log(`${cfg.width}x${cfg.height}`, cfg.mode, cfg.lang, "PASS");
    await page.close();
  }
} finally {
  await browser.close();
}
