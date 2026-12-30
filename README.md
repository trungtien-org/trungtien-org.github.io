# `trungtien-org` Unified UI Ecosystem (`trungtien-ui-hub` v1.2.0)

[![CI](https://github.com/trungtien-org/trungtien-org.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/trungtien-org/trungtien-org.github.io/actions/workflows/ci.yml)
[![Pages](https://github.com/trungtien-org/trungtien-org.github.io/actions/workflows/pages.yml/badge.svg)](https://trungtien-org.github.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **7 Independent Aesthetic Worlds · 35 Themes × Light/Dark (70 Modes) · 824 shadcn Registry Items · 20 Cross-World Comparisons · 62 Modular AI Skills · 1 Unified CLI & Single stdio MCP Server.**

Live Portal: **[https://trungtien-org.github.io/](https://trungtien-org.github.io/)**

![trungtien-ui Portal Light VI](docs/screenshots/home-light-vi.png)

![trungtien-ui Portal Dark EN](docs/screenshots/home-dark-en.png)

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

Instead of wiring 7 separate MCP servers, attach **one** zero-dependency stdio MCP server covering all 7 libraries, 824 components, 20 cross-world comparisons, 35 themes, and 62 AI skills.

### MCP Configuration (Claude Desktop · Cursor · Windsurf · Antigravity)

```json
{
  "mcpServers": {
    "trungtien-ui": {
      "command": "npx",
      "args": ["-y", "@trungtien-org/ui-cli", "mcp"]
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

## License

MIT © [trungtien-org](https://github.com/trungtien-org)
