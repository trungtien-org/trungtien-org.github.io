# `trungtien-org` Unified UI Ecosystem (`trungtien-ui-hub` v1.2.0)

[![CI](https://github.com/trungtien-org/trungtien-org.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/trungtien-org/trungtien-org.github.io/actions/workflows/ci.yml)
[![Pages](https://github.com/trungtien-org/trungtien-org.github.io/actions/workflows/pages.yml/badge.svg)](https://trungtien-org.github.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **7 Independent Aesthetic Worlds · 35 Themes × Light/Dark (70 Modes) · 824 shadcn Registry Items · 20 Cross-World Comparisons · 62 Modular AI Skills · 1 Unified CLI & Single stdio MCP Server.**

Live Portal: **[https://trungtien-org.github.io/](https://trungtien-org.github.io/)**

## Gallery and counting rules

Switch between seven illustrated train tickets on the homepage. `/explore?q=button` puts the seven exact registry slugs first. Open an item’s docs on demand, or compare two original docs pages on `/compare`. The built-in controls are independent Hub illustrations, not imported implementations. `/themes?lib=dial-ui` filters the palette directory.

Wave 6 baseline: 478 UI entries (including providers) + 339 blocks (including templates) + 7 foundation styles = 824 registry items. Dial has 68 UI entries and 45 blocks, or 113 without its style and 114 with it. Individual icons, skills and themes are separate counts. See [catalog.json](apps/web/public/catalog.json) for the synced inventory.

---

## 7 Independent UI Libraries

Each library stays clean and independent in its own repository and GitHub Pages subpath (`https://trungtien-org.github.io/<lib>/`) with zero CSS or bundle collision. This root portal aggregates discovery, cross-world comparison, machine-readable endpoints, and a single CLI/MCP entry point.

| Library | Version | Items | 5 Themes (× Light/Dark) | Icons | Skills | Live Showcase |
|---|---:|---:|---|---:|---:|---|
| **[Nibble UI](https://github.com/trungtien-org/nibble-ui)** | `v0.15.0` | **125** | `8bit`, `gameboy`, `rpg`, `win98`, `neo` | 113 | 12 | [trungtien-org.github.io/nibble-ui/](https://trungtien-org.github.io/nibble-ui/) |
| **[Gov UI](https://github.com/trungtien-org/gov-ui)** | `v2.3.1` | **123** | `gov-portal`, `university`, `admin-ops`, `civic-aaa`, `decree-doc` | 68 | 8 | [trungtien-org.github.io/gov-ui/](https://trungtien-org.github.io/gov-ui/) |
| **[Folio UI](https://github.com/trungtien-org/folio-ui)** | `v2.4.0` | **118** | `risograph`, `broadsheet`, `notebook`, `blueprint`, `zine` | 52 | 8 | [trungtien-org.github.io/folio-ui/](https://trungtien-org.github.io/folio-ui/) |
| **[Forma UI](https://github.com/trungtien-org/forma-ui)** | `v2.4.0` | **117** | `swiss`, `bauhaus`, `brutal`, `tui`, `poster` | 48 | 8 | [trungtien-org.github.io/forma-ui/](https://trungtien-org.github.io/forma-ui/) |
| **[Dial UI](https://github.com/trungtien-org/dial-ui)** | `v2.4.0` | **114** | `rams`, `field`, `eurorack`, `avionics`, `oscilloscope` | 71 | 8 | [trungtien-org.github.io/dial-ui/](https://trungtien-org.github.io/dial-ui/) |
| **[Inkwell UI](https://github.com/trungtien-org/inkwell-ui)** | `v2.4.0` | **114** | `ink`, `draft`, `watercolor`, `woodblock`, `chalk` | 65 | 8 | [trungtien-org.github.io/inkwell-ui/](https://trungtien-org.github.io/inkwell-ui/) |
| **[Prism UI](https://github.com/trungtien-org/prism-ui)** | `v2.4.0` | **113** | `liquid-glass`, `acrylic`, `ceramic`, `anodized`, `obsidian` | 76 | 10 | [trungtien-org.github.io/prism-ui/](https://trungtien-org.github.io/prism-ui/) |
| **Total** | **`v1.2.0`** | **824** | **35 themes (70 modes)** | **493** | **62** | **[trungtien-org.github.io/](https://trungtien-org.github.io/)** |

---

## Single Unified CLI & stdio MCP Server (`@trungtien-org/ui-cli`)

Instead of wiring 7 separate MCP servers, attach **one** zero-dependency stdio MCP server covering all 7 libraries, 824 registry items, 20 cross-world comparisons, 35 themes, and 62 AI skills.

### MCP Configuration (Claude Desktop · Cursor · Windsurf · Antigravity)

Build locally with `npm ci && npm run build`, then replace the absolute path below. The examples use `trungtien-ui` as shorthand for `node packages/cli/dist/index.js`; no published npm package is required.

```json
{
  "mcpServers": {
    "trungtien-ui": {
      "command": "node",
      "args": ["/absolute/path/to/packages/cli/dist/index.js", "mcp"]
    }
  }
}
```

- **8 Unified MCP Tools:** `list_libraries`, `list_components`, `search_components`, `get_component`, `compare_across_libraries`, `list_themes`, `list_skills`, `get_install_command`
- **3 Built-in Resources:** `trungtien://llms.txt`, `trungtien://catalog.json`, `trungtien://registry.json`

### CLI Commands

```bash
trungtien-ui libs
trungtien-ui list --lib prism-ui --type block
trungtien-ui search kanban
trungtien-ui themes --lib gov-ui
trungtien-ui skill list --lib folio-ui
trungtien-ui add prism-ui/optical-card --dry-run
trungtien-ui mcp
```

---

## Machine-Readable Endpoints

- Unified Catalog JSON: `https://trungtien-org.github.io/catalog.json`
- Unified shadcn Meta-Registry: `https://trungtien-org.github.io/r/registry.json`
- Concise AI Index: `https://trungtien-org.github.io/llms.txt`
- Complete AI Reference: `https://trungtien-org.github.io/llms-full.txt`

---

## Local Development & Catalog Sync

```bash
# Sync catalog, meta-registry, previews, llms.txt & sitemap from sibling repos (read-only)
npm run sync:catalog

# Or sync remotely from https://trungtien-org.github.io/<lib>/
npm run sync:catalog:remote

# Verify everything
npm run typecheck && npm run build && npm test

# Start dev portal
npm run dev
```

## Static routes and integration checks

Build first. Serve `apps/web/dist` without SPA fallback, for example `python3 -m http.server 4770 --bind 127.0.0.1 -d apps/web/dist`. In another terminal run `node scripts/check-pages.mjs http://127.0.0.1:4770 [screenshot-directory]` with Playwright and its Chromium browser available (or `NODE_PATH` pointing at an existing Playwright installation). This checks route status after directory redirects, hydration, search, history, theme controls, widths and unknown routes. The Hub never emits top-level directories for child sites.

For the next catalog sync, set `HUB_LIBRARY_ROOT` to the absolute parent containing the seven checkouts. Override individual paths with `HUB_NIBBLE_UI`, `HUB_DIAL_UI`, `HUB_FOLIO_UI`, `HUB_INKWELL_UI`, `HUB_PRISM_UI`, `HUB_FORMA_UI`, `HUB_GOV_UI` for separate approved worktrees. Explicit paths must contain a registry; missing files must not silently pull live data. Run `npm run sync:catalog && npm run typecheck && npm run build && npm test`. Review the inventory and screenshot diffs against the child SHAs before updating release figures.

For a coordinated local integration run, mount each child static build under its own `/<slug>/` base without SPA fallback. Set `HUB_STATIC_ORIGINS` to a JSON object mapping **all seven** slugs to loopback origins (e.g. `"dial-ui":"http://127.0.0.1:4771"`). `node scripts/check-library-pages.mjs` checks all distinct docs/theme links, unknown-route rejection and hydrated Button headings. It does not install, build or write into child repositories.

### Capture candidate thumbnails from a child build

`node scripts/capture-previews.mjs <library> <absolute-dist> <new-staging-directory> [slug ...]` reads only the committed Hub catalog and the selected local static build. Use the same Playwright environment as above. Example (no sync, no child build):

```sh
node scripts/capture-previews.mjs gov-ui "$GOV_DIST" "$REVIEW_DIR" button dialog card
```

Omit slugs to inventory the entire library. Pass a fresh staging directory outside `dist` and the repository for each run. Playwright maps the original `/<library>/docs/...` paths to files at a virtual loopback origin, denies external requests and never uses an SPA fallback. This is not an HTTP integration test. The Gov adapter targets only the sample area and checks the breadcrumb. Other sites need a unique `[data-hub-preview]` or an explicit `HUB_PREVIEW_SELECTOR` targeting the *demo body only*, not an article, tab bar, or whole docs shell. Verify its behavior per library before capture. Unsupported overlays, empty, ambiguous, oversized and missing previews are reported rather than substituted with a hero.

Inspect `<library>/report.json` and `sheet-*.png` (`-subset` for selected slugs), then the individual WebPs. A candidate is not approval. Record the build SHA; copy only reviewed files to `apps/web/src/previews/<library>/<slug>.webp` and rebuild. Vite emits each as a separate lazy-loaded URL, without changing the public registry. The gallery prefers those assets, then the original Button/Input crops, then labeled Hub illustrations or an explicit missing state. Validate item provenance, legibility and sample data before promotion. `npm test -w apps/web` prints coverage by registry group.

## License

MIT © [trungtien-org](https://github.com/trungtien-org)
