// Integration gate: point each slug at its own static build mounted at /<slug>/.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import catalog from "../apps/web/public/catalog.json" with { type: "json" };
const { chromium } = createRequire(import.meta.url)("playwright");
const origins = JSON.parse(process.env.HUB_STATIC_ORIGINS || "{}");
const browser = await chromium.launch();
const failures = [];
try {
  for (const lib of catalog.libraries) {
    const root = new URL(origins[lib.slug]);
    assert.ok(["127.0.0.1", "localhost"].includes(root.hostname), "Provide local static servers only");
    const page = await browser.newPage();
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === root.origin ? route.continue() : route.abort(),
    );
    const urls = new Set([
      lib.liveUrl,
      ...lib.themes.map((theme) => theme.deepLinkUrl),
      ...catalog.items.filter((i) => i.lib === lib.slug).map((i) => i.docsUrl),
    ]);
    const missing = await fetch(new URL(`/${lib.slug}/docs/unknown-hub-test-page`, root));
    assert.equal(missing.status, 404, `${lib.slug}: server must not serve an SPA fallback`);
    for (const link of urls) {
      const { pathname, search } = new URL(link);
      const url = new URL(pathname + search, root);
      const status = (await fetch(url, { method: "HEAD" })).status;
      if (status !== 200) failures.push(`${url}: HTTP ${status}`);
      else if (pathname.endsWith("/button")) {
        try {
          await page.goto(url.href, { waitUntil: "domcontentloaded" });
          await page
            .locator("h1,h2")
            .filter({ hasText: /button|nút bấm/i })
            .first()
            .waitFor({ timeout: 6000 });
        } catch {
          failures.push(`${url}: missing Button heading`);
        }
      }
    }
    console.log(lib.slug, urls.size, "distinct URLs checked");
    await page.close();
  }
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}
