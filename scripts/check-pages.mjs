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
  "/explore": /registry/i,
  "/compare": /so sánh|compare/i,
  "/themes": /35/,
  "/mcp": /MCP/,
};
const browser = await chromium.launch();
try {
  for (const path of ["/unknown", "/explore/invalid", "/nibble-ui/docs/components/button"]) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }
  for (const [width, mode, lang] of [
    [1440, "light", "vi"],
    [390, "dark", "en"],
    [390, "light", "vi"],
    [320, "dark", "vi"],
    [1440, "dark", "en"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: width > 390 ? 900 : 844 },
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
      { mode, lang },
    );
    page.setDefaultTimeout(7000);
    const check = async (name) => {
      await page.locator("main img").evaluateAll((images) =>
        Promise.all(
          images
            .filter((image) => {
              const rect = image.getBoundingClientRect();
              return rect.top < innerHeight && rect.bottom > 0;
            })
            .map((image) => image.decode()),
        ),
      );
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.equal(overflow, 0, `${width} ${name}: overflow ${overflow}`);
      if (out) await page.screenshot({ path: join(out, `${width}-${mode}-${lang}-${name}.png`) });
    };
    for (const [path, heading] of Object.entries(routes)) {
      const url = origin + path + (path === "/explore" ? "?q=Button" : "");
      const response = await page.goto(url);
      assert.equal(response.status(), 200, url);
      assert.ok(
        (await response.text()).includes(
          `rel="canonical" href="https://trungtien-org.github.io${path}"`,
        ),
      );
      assert.equal((await page.reload()).status(), 200, url);
      assert.match(await page.locator("main h1").innerText(), heading);
      await check(path.slice(1) || "home");
      if (path === "/") {
        const note = page.locator("main details");
        assert.equal(await note.evaluate((el) => el.open), false);
        await note.locator("summary").click();
        assert.match(await note.innerText(), /provider/);
        await note.locator("summary").click();
        assert.equal(await page.locator(".ticket select option:checked").innerText(), "Huế");
        await page.locator(".ticket button").last().click();
        await page.locator(".ticket select").selectOption("1");
        for (const style of await page.locator(".choice").all()) {
          await style.click();
          assert.equal(await page.locator("output").innerText(), "2");
          assert.equal(await page.locator(".ticket select").inputValue(), "1");
        }
      } else if (path === "/explore") {
        assert.doesNotMatch(await page.locator("main").innerText(), /Wave 6/);
        assert.equal(await page.locator("article .snapshot img[loading=lazy]").count(), 7);
        const hrefs = await page
          .locator("article h2 a")
          .evaluateAll((nodes) => nodes.slice(0, 7).map((a) => a.href));
        assert.equal(new Set(hrefs).size, 7);
        assert.ok(hrefs.every((h) => h.endsWith("/button")));
        await page.locator("article button").first().click();
        assert.equal(await page.locator("iframe").count(), 1);
        await page.locator("dialog[open] button").first().click();
        await page.locator("iframe").waitFor({ state: "detached" });
        await page.locator("article summary").first().click();
        assert.equal(await page.locator("article code:visible").count(), 2);
        assert.match(
          await page.locator("article details[open]").innerText(),
          /Wave 6|local build|bản dựng cục bộ/,
        );
        await page.locator("main input[type=search]").fill("zzz_no_match");
        await check("empty");
        await page.locator("main button.control").first().click();
        await page.locator("article").first().waitFor();
      } else if (path === "/compare") {
        assert.equal(await page.locator(".snapshot img").count(), 7);
        assert.doesNotMatch(await page.locator("main").innerText(), /Wave 6/);
        const originals = page.getByRole("button", { name: /Đối chiếu bản thật|Compare originals/ });
        await originals.click();
        assert.equal(await page.locator("iframe").count(), 2);
        await originals.click();
        await page.locator(".choice").nth(1).click();
        await check("input");
        assert.equal(await page.locator(".snapshot img").count(), 7);
        await page.getByRole("button", { name: /Thử minh họa|Try illustrations/ }).click();
        await check("samples");
        for (const concept of await page.locator(".choice").all()) {
          await concept.click();
          assert.equal(await page.locator("article .specimen").count(), 7);
        }
        await page.locator(".choice").nth(2).click();
        await page.locator(".specimen .action").first().click();
        await page.locator("dialog[open]").waitFor();
        await page.keyboard.press("Escape");
        await page.locator("dialog[open]").waitFor({ state: "detached" });
        for (const select of await page.locator("article select").all()) {
          assert.equal(await select.locator("option").count(), 5);
          for (let i = 1; i < 5; i++) await select.selectOption(String(i));
        }
        await page.locator(".choice").first().click();
        await page.locator("main input[type=checkbox]").check();
        assert.equal(await page.locator(".specimen button:disabled").count(), 7);
        await page.locator("main select").first().selectOption("dark");
        await page.evaluate(() => scrollTo(0, 0));
        await check("disabled");
      } else if (path === "/themes") {
        assert.equal(await page.locator("article a").count(), 35);
      }
      assert.equal(await page.locator("iframe").count(), 0);
    }
    await page.goto(origin);
    await page.locator('main a[href="/explore"]').click();
    await page.locator("main input[type=search]").fill("Button");
    await page.locator("main select").first().selectOption("dial-ui");
    await page.goBack();
    await page.waitForFunction(() => document.querySelector("main select")?.value === "all");
    await page.goForward();
    await page.waitForFunction(() => document.querySelector("main select")?.value === "dial-ui");
    await page.keyboard.press("Control+k");
    await page.locator("[role=dialog][data-state=open]").waitFor();
    await check("palette");
    await page.locator("[role=combobox]").last().fill("Button");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    assert.deepEqual(errors, []);
    console.log(width, mode, lang, "PASS");
    await page.close();
  }
} finally {
  await browser.close();
}
