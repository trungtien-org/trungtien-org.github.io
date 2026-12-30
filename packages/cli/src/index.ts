import { spawnSync } from "node:child_process";
import { loadCatalog } from "./catalog";
import { runMcpServer } from "./mcp";

const VERSION = "1.2.0";

function getFlag(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  const prefix = `${flag}=`;
  const found = args.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
}

function hasFlag(args: string[], flag: string): boolean {
  return args.includes(flag);
}

function printHelp() {
  console.log(`@trungtien-org/ui-cli v${VERSION} — Unified CLI & Single stdio MCP Server for all 7 trungtien-org UI libraries

Usage:
  trungtien-ui --version
  trungtien-ui libs [--json]
  trungtien-ui list [--lib <name>] [--type ui|block|style] [--json]
  trungtien-ui search <query> [--lib <name>] [--json]
  trungtien-ui themes [--lib <name>] [--json]
  trungtien-ui skill list [--lib <name>] [--json]
  trungtien-ui add <lib>/<slug> [--dry-run]
  trungtien-ui mcp`);
}

function normalizeType(raw?: string): string | null {
  if (!raw || raw === "all") return null;
  if (raw === "style") return "registry:style";
  if (raw === "ui") return "registry:ui";
  if (raw === "block") return "registry:block";
  return raw;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || hasFlag(args, "--help") || hasFlag(args, "-h")) {
    printHelp();
    return;
  }

  if (hasFlag(args, "--version") || hasFlag(args, "-v")) {
    console.log(VERSION);
    return;
  }

  const cmd = args[0];
  const asJson = hasFlag(args, "--json");

  if (cmd === "mcp") {
    await runMcpServer();
    return;
  }

  const catalog = await loadCatalog();

  if (cmd === "libs") {
    if (asJson) {
      console.log(JSON.stringify({ count: catalog.libraries.length, libraries: catalog.libraries }, null, 2));
      return;
    }
    console.log(
      `trungtien-org UI Ecosystem (${catalog.stats.libraryCount} libraries · ${catalog.stats.itemCount} items · ${catalog.stats.themeCount} themes · ${catalog.stats.skillCount} skills)\n`,
    );
    for (const lib of catalog.libraries) {
      console.log(
        `  ${lib.slug.padEnd(12)} v${lib.version.padEnd(8)} ${String(lib.itemCount).padStart(3)} items  ${String(lib.themeCount).padStart(2)} themes  ${String(lib.skillCount).padStart(2)} skills  ${lib.liveUrl}`,
      );
    }
    return;
  }

  if (cmd === "list") {
    const lib = getFlag(args, "--lib");
    const type = normalizeType(getFlag(args, "--type"));
    let items = catalog.items;
    if (lib) items = items.filter((i) => i.lib === lib);
    if (type) items = items.filter((i) => i.type === type);

    if (asJson) {
      console.log(JSON.stringify({ count: items.length, items }, null, 2));
      return;
    }
    console.log(`Found ${items.length} registry items:`);
    for (const item of items) {
      console.log(`  ${item.id.padEnd(36)} [${item.type.replace("registry:", "")}]  ${item.title}`);
    }
    return;
  }

  if (cmd === "search") {
    const lib = getFlag(args, "--lib");
    const queryParts = args.slice(1).filter((a, idx, arr) => {
      if (a.startsWith("--")) return false;
      if (idx > 0 && arr[idx - 1] === "--lib") return false;
      return true;
    });
    const query = queryParts.join(" ").trim().toLowerCase();
    if (!query) {
      console.error("Usage: trungtien-ui search <query> [--lib <name>]");
      process.exit(1);
    }
    let items = catalog.items;
    if (lib) items = items.filter((i) => i.lib === lib);
    const matches = items.filter(
      (i) =>
        i.id.toLowerCase().includes(query) ||
        i.slug.toLowerCase().includes(query) ||
        i.title.toLowerCase().includes(query) ||
        i.description.toLowerCase().includes(query),
    );
    if (asJson) {
      console.log(JSON.stringify({ query, count: matches.length, items: matches }, null, 2));
      return;
    }
    console.log(`Search "${query}" -> ${matches.length} matches:`);
    for (const item of matches) {
      console.log(`  ${item.id.padEnd(36)} ${item.title}  (${item.installCmd})`);
    }
    return;
  }

  if (cmd === "themes") {
    const lib = getFlag(args, "--lib");
    const themes = lib ? catalog.themes.filter((t) => t.lib === lib) : catalog.themes;
    if (asJson) {
      console.log(JSON.stringify({ count: themes.length, modeCount: themes.length * 2, themes }, null, 2));
      return;
    }
    console.log(`Found ${themes.length} themes (${themes.length * 2} Light/Dark modes):`);
    for (const t of themes) {
      console.log(`  ${t.id.padEnd(28)} ${t.name.padEnd(22)} ${t.deepLinkUrl}`);
    }
    return;
  }

  if (cmd === "skill" && args[1] === "list") {
    const lib = getFlag(args, "--lib");
    const skills = lib ? catalog.skills.filter((s) => s.lib === lib) : catalog.skills;
    if (asJson) {
      console.log(JSON.stringify({ count: skills.length, skills }, null, 2));
      return;
    }
    console.log(`Found ${skills.length} modular AI skills:`);
    for (const sk of skills) {
      console.log(`  ${sk.id.padEnd(40)} ${sk.title}`);
    }
    return;
  }

  if (cmd === "add") {
    const target = args[1];
    const dryRun = hasFlag(args, "--dry-run");
    if (!target || !target.includes("/")) {
      console.error("Usage: trungtien-ui add <lib>/<slug> [--dry-run]");
      process.exit(1);
    }
    const found = catalog.items.find((i) => i.id === target);
    if (!found) {
      console.error(`Unknown component '${target}'. Run 'trungtien-ui search <query>' to find valid <lib>/<slug> IDs.`);
      process.exit(1);
    }
    if (dryRun) {
      console.log(
        JSON.stringify(
          {
            dryRun: true,
            id: found.id,
            jsonUrl: found.jsonUrl,
            command: found.installCmd,
          },
          null,
          2,
        ),
      );
      return;
    }
    const res = spawnSync("npx", ["shadcn@latest", "add", found.jsonUrl], {
      stdio: "inherit",
    });
    process.exit(res.status ?? 0);
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error("[trungtien-ui] Error:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
