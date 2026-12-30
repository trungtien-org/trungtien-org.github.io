import { loadAssetTextSync, loadCatalogSync, type HubCatalog } from "./catalog";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

const MCP_VERSION = "1.2.0";

function buildTools(catalog: HubCatalog) {
  const { libraryCount, itemCount, themeCount, modeCount, skillCount, comparisonCount } = catalog.stats;
  const conceptSample = catalog.comparisons.map((c) => c.key).join(", ");
  return [
    {
      name: "list_libraries",
      description:
        `List all ${libraryCount} independent trungtien-org UI libraries (nibble-ui, dial-ui, folio-ui, inkwell-ui, prism-ui, forma-ui, gov-ui) with versions, counts, 5 themes each, live URLs and registry endpoints.`,
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "list_components",
      description:
        `List all ${itemCount} shadcn registry items across all ${libraryCount} libraries, optionally filtered by library slug or item type (style, ui, block).`,
      inputSchema: {
        type: "object",
        properties: {
          lib: { type: "string", description: "Optional library slug (e.g. prism-ui, gov-ui, nibble-ui)" },
          type: {
            type: "string",
            enum: ["all", "style", "ui", "block", "registry:style", "registry:ui", "registry:block"],
          },
        },
      },
    },
    {
      name: "search_components",
      description: `Search across all ${itemCount} components and blocks by keyword, optionally scoped to one library.`,
      inputSchema: {
        type: "object",
        required: ["query"],
        properties: {
          query: { type: "string" },
          lib: { type: "string" },
        },
      },
    },
    {
      name: "get_component",
      description: "Get full metadata, dependencies, docs URL, JSON URL, and install commands for a component (`<lib>/<slug>`).",
      inputSchema: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", description: "Component identifier in <lib>/<slug> format, e.g. prism-ui/optical-card" },
        },
      },
    },
    {
      name: "compare_across_libraries",
      description:
        `Compare how ${comparisonCount} curated component concepts (${conceptSample}) are crafted across all ${libraryCount} libraries.`,
      inputSchema: {
        type: "object",
        required: ["concept"],
        properties: {
          concept: { type: "string" },
        },
      },
    },
    {
      name: "list_themes",
      description: `List all ${themeCount} themes (× Light/Dark = ${modeCount} modes) across the ${libraryCount} libraries with live showcase deep links.`,
      inputSchema: {
        type: "object",
        properties: {
          lib: { type: "string" },
        },
      },
    },
    {
      name: "list_skills",
      description: `List all ${skillCount} modular AI skills across the ${libraryCount} libraries with install commands.`,
      inputSchema: {
        type: "object",
        properties: {
          lib: { type: "string" },
        },
      },
    },
    {
      name: "get_install_command",
      description: "Resolve `<lib>/<slug>` into the canonical `npx shadcn@latest add https://trungtien-org.github.io/<lib>/r/<slug>.json` command.",
      inputSchema: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string", description: "Component identifier in <lib>/<slug> format" },
        },
      },
    },
  ];
}

function buildResources(catalog: HubCatalog) {
  const { libraryCount, itemCount, themeCount, skillCount, comparisonCount } = catalog.stats;
  return [
    {
      uri: "trungtien://llms.txt",
      name: "trungtien-org Ecosystem llms.txt",
      description: `Unified AI index covering all ${libraryCount} trungtien-org UI libraries, CLI, MCP, and endpoints.`,
      mimeType: "text/plain",
    },
    {
      uri: "trungtien://catalog.json",
      name: "trungtien-org Full Catalog JSON",
      description: `Complete structured JSON catalog (${libraryCount} libraries, ${itemCount} items, ${themeCount} themes, ${skillCount} skills, ${comparisonCount} comparisons).`,
      mimeType: "application/json",
    },
    {
      uri: "trungtien://registry.json",
      name: "trungtien-org Unified shadcn Meta-Registry",
      description: `Unified shadcn meta-registry pointing all ${itemCount} items to canonical HTTPS JSON URLs.`,
      mimeType: "application/json",
    },
  ];
}

function normalizeType(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw || raw === "all") return null;
  if (raw === "style") return "registry:style";
  if (raw === "ui") return "registry:ui";
  if (raw === "block") return "registry:block";
  return raw;
}

function executeTool(catalog: HubCatalog, name: string, args: Record<string, unknown> = {}) {
  switch (name) {
    case "list_libraries": {
      return {
        count: catalog.libraries.length,
        stats: catalog.stats,
        libraries: catalog.libraries,
      };
    }
    case "list_components": {
      const lib = typeof args.lib === "string" && args.lib.trim() ? args.lib.trim() : null;
      const type = normalizeType(args.type);
      let items = catalog.items;
      if (lib) items = items.filter((i) => i.lib === lib);
      if (type) items = items.filter((i) => i.type === type);
      return { count: items.length, items };
    }
    case "search_components": {
      const q = String(args.query ?? "").trim().toLowerCase();
      const lib = typeof args.lib === "string" && args.lib.trim() ? args.lib.trim() : null;
      let items = catalog.items;
      if (lib) items = items.filter((i) => i.lib === lib);
      const matches = items.filter(
        (i) =>
          i.id.toLowerCase().includes(q) ||
          i.slug.toLowerCase().includes(q) ||
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q),
      );
      return { query: q, count: matches.length, items: matches };
    }
    case "get_component": {
      const id = String(args.id ?? args.name ?? "").trim();
      const found = catalog.items.find((i) => i.id === id || i.slug === id);
      if (!found) return { error: `Component '${id}' not found. Use format '<lib>/<slug>'.` };
      return found;
    }
    case "compare_across_libraries": {
      const q = String(args.concept ?? "").trim().toLowerCase();
      const curated = catalog.comparisons.find(
        (c) =>
          c.key === q ||
          c.label.toLowerCase().includes(q) ||
          c.labelVi.toLowerCase().includes(q),
      );
      if (curated) {
        return { mode: "curated", count: curated.entries.length, comparison: curated };
      }
      // Dynamic fallback: search matching slugs across all 7 libraries
      const matches = catalog.items.filter(
        (i) => i.slug.toLowerCase().includes(q) || i.title.toLowerCase().includes(q),
      );
      return {
        mode: "dynamic",
        concept: q,
        count: matches.length,
        availableCurated: catalog.comparisons.map((c) => c.key),
        entries: matches,
      };
    }
    case "list_themes": {
      const lib = typeof args.lib === "string" && args.lib.trim() ? args.lib.trim() : null;
      const themes = lib ? catalog.themes.filter((t) => t.lib === lib) : catalog.themes;
      return { count: themes.length, modeCount: themes.length * 2, themes };
    }
    case "list_skills": {
      const lib = typeof args.lib === "string" && args.lib.trim() ? args.lib.trim() : null;
      const skills = lib ? catalog.skills.filter((s) => s.lib === lib) : catalog.skills;
      return { count: skills.length, skills };
    }
    case "get_install_command": {
      const id = String(args.id ?? "").trim();
      const found = catalog.items.find((i) => i.id === id);
      if (!found) {
        return { error: `Component '${id}' not found. Expected '<lib>/<slug>' (e.g. prism-ui/optical-card).` };
      }
      return {
        id: found.id,
        library: found.lib,
        slug: found.slug,
        jsonUrl: found.jsonUrl,
        docsUrl: found.docsUrl,
        shadcnCommand: found.installCmd,
        cliCommand: found.cliCmd,
      };
    }
    default:
      return { error: `Unknown tool: ${name}` };
  }
}

function readResource(uri: string) {
  if (uri === "trungtien://llms.txt") {
    const text = loadAssetTextSync("llms.txt") ?? "";
    return { uri, mimeType: "text/plain", text };
  }
  if (uri === "trungtien://catalog.json") {
    const text = loadAssetTextSync("catalog.json") ?? "{}";
    return { uri, mimeType: "application/json", text };
  }
  if (uri === "trungtien://registry.json") {
    const text = loadAssetTextSync("registry.json") ?? "{}";
    return { uri, mimeType: "application/json", text };
  }
  return null;
}

function sendJson(msg: unknown, useContentLength: boolean) {
  const payload = JSON.stringify(msg);
  if (useContentLength) {
    const len = Buffer.byteLength(payload, "utf8");
    process.stdout.write(`Content-Length: ${len}\r\n\r\n${payload}`);
  } else {
    process.stdout.write(`${payload}\n`);
  }
}

export async function runMcpServer(): Promise<void> {
  const catalog = loadCatalogSync();
  if (!catalog) {
    process.stderr.write("[trungtien-ui mcp] Bundled catalog.json not found.\n");
    process.exit(1);
  }

  const tools = buildTools(catalog);
  const resources = buildResources(catalog);
  let buffer = "";
  let useContentLength = false;

  const handleRequest = (req: JsonRpcRequest) => {
    if (req.id === undefined) return;

    if (req.method === "initialize") {
      sendJson(
        {
          jsonrpc: "2.0",
          id: req.id,
          result: {
            protocolVersion: "2024-11-05",
            capabilities: { tools: {}, resources: {} },
            serverInfo: { name: "trungtien-ui-mcp", version: MCP_VERSION },
          },
        },
        useContentLength,
      );
      return;
    }

    if (req.method === "tools/list") {
      sendJson({ jsonrpc: "2.0", id: req.id, result: { tools } }, useContentLength);
      return;
    }

    if (req.method === "tools/call") {
      const toolName = String(req.params?.name ?? "");
      const toolArgs = (req.params?.arguments ?? {}) as Record<string, unknown>;
      const output = executeTool(catalog, toolName, toolArgs);
      sendJson(
        {
          jsonrpc: "2.0",
          id: req.id,
          result: {
            content: [{ type: "text", text: JSON.stringify(output, null, 2) }],
          },
        },
        useContentLength,
      );
      return;
    }

    if (req.method === "resources/list") {
      sendJson(
        { jsonrpc: "2.0", id: req.id, result: { resources } },
        useContentLength,
      );
      return;
    }

    if (req.method === "resources/read") {
      const uri = String(req.params?.uri ?? "");
      const res = readResource(uri);
      if (!res) {
        sendJson(
          {
            jsonrpc: "2.0",
            id: req.id,
            error: { code: -32602, message: `Resource not found: ${uri}` },
          },
          useContentLength,
        );
        return;
      }
      sendJson(
        { jsonrpc: "2.0", id: req.id, result: { contents: [res] } },
        useContentLength,
      );
      return;
    }

    sendJson(
      {
        jsonrpc: "2.0",
        id: req.id,
        error: { code: -32601, message: `Method not found: ${req.method}` },
      },
      useContentLength,
    );
  };

  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk: string) => {
    buffer += chunk;

    while (buffer.length > 0) {
      if (buffer.startsWith("Content-Length:")) {
        useContentLength = true;
        const headerEnd = buffer.indexOf("\r\n\r\n");
        if (headerEnd === -1) break;
        const header = buffer.slice(0, headerEnd);
        const match = header.match(/Content-Length:\s*(\d+)/i);
        if (!match) break;
        const bodyLen = Number(match[1]);
        const rest = buffer.slice(headerEnd + 4);
        const restBuf = Buffer.from(rest, "utf8");
        if (restBuf.length < bodyLen) break;
        const body = restBuf.subarray(0, bodyLen).toString("utf8");
        buffer = restBuf.subarray(bodyLen).toString("utf8");
        try {
          handleRequest(JSON.parse(body) as JsonRpcRequest);
        } catch {
          // ignore malformed packet
        }
      } else {
        const nl = buffer.indexOf("\n");
        if (nl === -1) break;
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line) continue;
        try {
          handleRequest(JSON.parse(line) as JsonRpcRequest);
        } catch {
          // ignore malformed line
        }
      }
    }
  });

  await new Promise<void>((resolve) => {
    process.stdin.on("end", () => resolve());
  });
}
