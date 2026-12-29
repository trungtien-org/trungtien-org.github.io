#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(cliRoot, "../..");
const publicDir = path.join(repoRoot, "apps/web/public");
const distAssetsDir = path.join(cliRoot, "dist/assets");

fs.mkdirSync(distAssetsDir, { recursive: true });

const copies = [
  [path.join(publicDir, "catalog.json"), path.join(distAssetsDir, "catalog.json")],
  [path.join(publicDir, "llms.txt"), path.join(distAssetsDir, "llms.txt")],
  [path.join(publicDir, "r/registry.json"), path.join(distAssetsDir, "registry.json")],
];

for (const [src, dest] of copies) {
  if (!fs.existsSync(src)) {
    throw new Error(`Missing source asset: ${src}. Run 'npm run sync:catalog' first.`);
  }
  fs.copyFileSync(src, dest);
}

const binPath = path.join(cliRoot, "dist/index.js");
if (fs.existsSync(binPath)) {
  fs.chmodSync(binPath, 0o755);
}

console.log("[cli] Copied catalog.json, llms.txt, and registry.json into packages/cli/dist/assets/");
