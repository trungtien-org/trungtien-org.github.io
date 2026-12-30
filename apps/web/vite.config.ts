import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import catalog from "./src/generated-catalog";
import { getPageTitle } from "./src/lib/i18n";
import { matchRoute } from "./src/lib/router";

export default defineConfig({
  base: "/",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "portal-pages",
      apply: "build",
      enforce: "post",
      generateBundle(_, bundle) {
        const index = bundle["index.html"];
        if (index.type !== "asset") this.error("Expected a portal HTML entry");
        const shell = String(index.source);
        // Only these directories belong to the portal. Never shadow child Pages sites.
        for (const path of ["/", "/explore", "/compare", "/themes", "/mcp"]) {
          const title = getPageTitle(matchRoute(path).page, "vi", catalog.stats);
          const html = shell
            .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
            .replace(/(<meta property="og:title" content=")[^"]+/, `$1${title}`)
            .replaceAll('https://trungtien-org.github.io/"', `https://trungtien-org.github.io${path}"`);
          if (path === "/") index.source = html;
          else this.emitFile({ type: "asset", fileName: `${path.slice(1)}/index.html`, source: html });
        }
      },
    },
  ],
  build: { outDir: "dist", sourcemap: false },
});
