import test from "node:test";
import catalog from '../../../../apps/web/public/catalog.json' with { type: 'json' };
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_BIN = path.resolve(__dirname, "../../dist/index.js");

function runCli(args, cwd = "/tmp") {
  return execFileSync(process.execPath, [CLI_BIN, ...args], {
    cwd,
    encoding: "utf8",
  });
}

function runMcp(requests, useContentLength = false, cwd = "/tmp") {
  const input = requests
    .map((req) => {
      const payload = JSON.stringify(req);
      if (useContentLength) {
        return `Content-Length: ${Buffer.byteLength(payload, "utf8")}\r\n\r\n${payload}`;
      }
      return `${payload}\n`;
    })
    .join("");

  const res = spawnSync(process.execPath, [CLI_BIN, "mcp"], {
    cwd,
    input,
    encoding: "utf8",
  });
  assert.equal(res.status, 0, `MCP exited with ${res.status}: ${res.stderr}`);

  const messages = [];
  if (useContentLength) {
    let rest = res.stdout;
    while (rest.length > 0) {
      const idx = rest.indexOf("\r\n\r\n");
      if (idx === -1) break;
      const header = rest.slice(0, idx);
      const len = Number(header.match(/Content-Length:\s*(\d+)/i)[1]);
      const bodyBuf = Buffer.from(rest.slice(idx + 4), "utf8");
      messages.push(JSON.parse(bodyBuf.subarray(0, len).toString("utf8")));
      rest = bodyBuf.subarray(len).toString("utf8");
    }
  } else {
    for (const line of res.stdout.split("\n")) {
      if (line.trim()) messages.push(JSON.parse(line));
    }
  }
  return messages;
}

test("CLI runs standalone from /tmp and reports 7 libs, all registry items, 35 themes, 62 skills (v1.2.0)", () => {
  assert.equal(runCli(["--version"]).trim(), "1.2.0");

  const libs = JSON.parse(runCli(["libs", "--json"]));
  assert.equal(libs.count, 7);

  const list = JSON.parse(runCli(["list", "--json"]));
  assert.equal(list.count, 843);
  assert.equal(list.count, catalog.items.length);

  const search = JSON.parse(runCli(["search", "kanban", "--json"]));
  assert.ok(search.count >= 7, `Expected >=7 kanban matches, got ${search.count}`);

  const themes = JSON.parse(runCli(["themes", "--json"]));
  assert.equal(themes.count, 35);
  assert.equal(themes.modeCount, 70);

  const skills = JSON.parse(runCli(["skill", "list", "--json"]));
  assert.equal(skills.count, 62);
  const nibbleSkills = skills.skills.filter((s) => s.lib === "nibble-ui");
  assert.equal(nibbleSkills.length, 12);
  for (const s of nibbleSkills) {
    assert.equal(s.installCmd, `npx @nibble-ui/cli skill add ${s.name}`);
  }

  const dryAdd = JSON.parse(runCli(["add", "prism-ui/optical-card", "--dry-run"]));
  assert.equal(dryAdd.jsonUrl, "https://trungtien-org.github.io/prism-ui/r/optical-card.json");
  assert.equal(
    dryAdd.command,
    "npx shadcn@latest add https://trungtien-org.github.io/prism-ui/r/optical-card.json",
  );

  const wave7DryAdd = JSON.parse(runCli(["add", "gov-ui/appointment-booking", "--dry-run"]));
  assert.equal(
    wave7DryAdd.jsonUrl,
    "https://trungtien-org.github.io/gov-ui/r/appointment-booking.json",
  );
});

test("MCP server supports NDJSON from /tmp with 8 tools and 3 resources", () => {
  const responses = runMcp(
    [
      { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
      { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
      { jsonrpc: "2.0", id: 3, method: "resources/list", params: {} },
      { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "list_libraries", arguments: {} } },
      { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "list_components", arguments: {} } },
      { jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "compare_across_libraries", arguments: { concept: "kanban-board" } } },
      { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "list_skills", arguments: {} } },
      { jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "list_themes", arguments: {} } },
      { jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "get_install_command", arguments: { id: "gov-ui/vneid-sso-auth-card" } } },
      { jsonrpc: "2.0", id: 10, method: "resources/read", params: { uri: "trungtien://llms.txt" } },
      { jsonrpc: "2.0", id: 11, method: "tools/call", params: { name: "compare_across_libraries", arguments: { concept: "segmented-control" } } },
    ],
    false,
    "/tmp",
  );

  assert.equal(responses[0].result.serverInfo.name, "trungtien-ui-mcp");
  assert.equal(responses[0].result.serverInfo.version, "1.2.0");
  assert.equal(responses[1].result.tools.length, 8);
  assert.equal(responses[2].result.resources.length, 3);

  const libs = JSON.parse(responses[3].result.content[0].text);
  assert.equal(libs.count, 7);
  assert.equal(libs.stats.comparisonCount, 20);

  const comps = JSON.parse(responses[4].result.content[0].text);
  assert.equal(comps.count, 843);
  assert.equal(comps.count, catalog.items.length);

  const cmp = JSON.parse(responses[5].result.content[0].text);
  assert.equal(cmp.count, 7);

  const skills = JSON.parse(responses[6].result.content[0].text);
  assert.equal(skills.count, 62);
  const mcpNibbleSkills = skills.skills.filter((s) => s.lib === "nibble-ui");
  assert.equal(mcpNibbleSkills.length, 12);
  for (const s of mcpNibbleSkills) {
    assert.equal(s.installCmd, `npx @nibble-ui/cli skill add ${s.name}`);
  }

  const themes = JSON.parse(responses[7].result.content[0].text);
  assert.equal(themes.count, 35);

  const install = JSON.parse(responses[8].result.content[0].text);
  assert.equal(
    install.shadcnCommand,
    "npx shadcn@latest add https://trungtien-org.github.io/gov-ui/r/vneid-sso-auth-card.json",
  );

  assert.ok(responses[9].result.contents[0].text.includes("trungtien-org UI Ecosystem"));

  const wave6Cmp = JSON.parse(responses[10].result.content[0].text);
  assert.equal(wave6Cmp.mode, "curated");
  assert.equal(wave6Cmp.count, 7);
});

test("MCP server supports Content-Length framing from /tmp", () => {
  const responses = runMcp(
    [
      { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
      { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "search_components", arguments: { query: "decree" } } },
    ],
    true,
    "/tmp",
  );
  assert.equal(responses.length, 2);
  const search = JSON.parse(responses[1].result.content[0].text);
  assert.ok(search.count >= 1);
});
