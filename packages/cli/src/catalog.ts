import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface LibrarySummary {
  slug: string;
  name: string;
  version: string;
  category: string;
  badge: string;
  badgeVi: string;
  tagline: string;
  taglineVi: string;
  itemCount: number;
  uiCount: number;
  blockCount: number;
  iconCount: number;
  skillCount: number;
  themeCount: number;
  wcag: string;
  license: string;
  liveUrl: string;
  repoUrl: string;
  registryUrl: string;
  llmsUrl: string;
  quickAddCmd: string;
  themes: ThemeSummary[];
}

export interface ThemeSummary {
  id: string;
  lib: string;
  libName: string;
  theme: string;
  name: string;
  era: string;
  category: string;
  traits: string;
  traitsVi: string;
  deepLinkUrl: string;
}

export interface CatalogItemSummary {
  id: string;
  lib: string;
  libName: string;
  slug: string;
  type: string;
  group: string;
  title: string;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  installCmd: string;
  cliCmd: string;
  docsUrl: string;
  jsonUrl: string;
}

export interface SkillSummary {
  id: string;
  lib: string;
  libName: string;
  name: string;
  title: string;
  titleVi: string;
  summary: string;
  summaryVi: string;
  category: string;
  tags: string[];
  installCmd: string;
  repoUrl: string;
}

export interface ComparisonSummary {
  key: string;
  label: string;
  labelVi: string;
  summary: string;
  summaryVi: string;
  entries: Array<{
    lib: string;
    libName: string;
    slug: string;
    id: string;
    title: string;
    description: string;
    installCmd: string;
    cliCmd: string;
    docsUrl: string;
    jsonUrl: string;
  }>;
}

export interface HubCatalog {
  name: string;
  version: string;
  homepage: string;
  repository: string;
  stats: {
    libraryCount: number;
    itemCount: number;
    themeCount: number;
    modeCount: number;
    skillCount: number;
    iconCount: number;
    comparisonCount: number;
  };
  libraries: LibrarySummary[];
  themes: ThemeSummary[];
  skills: SkillSummary[];
  comparisons: ComparisonSummary[];
  items: CatalogItemSummary[];
}

const REMOTE_ORIGIN = "https://trungtien-org.github.io";

function resolveAssetsDir(): string | null {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.join(here, "assets"),
    path.join(here, "../dist/assets"),
    path.join(here, "../../../apps/web/public"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "catalog.json"))) {
      return dir;
    }
  }
  return null;
}

let cachedCatalog: HubCatalog | null = null;

export function loadCatalogSync(): HubCatalog | null {
  if (cachedCatalog) return cachedCatalog;
  const dir = resolveAssetsDir();
  if (!dir) return null;
  const parsed = JSON.parse(fs.readFileSync(path.join(dir, "catalog.json"), "utf8")) as HubCatalog;
  cachedCatalog = parsed;
  return parsed;
}

export async function loadCatalog(): Promise<HubCatalog> {
  const local = loadCatalogSync();
  if (local) return local;
  const res = await fetch(`${REMOTE_ORIGIN}/catalog.json`);
  if (!res.ok) {
    throw new Error(`Failed to fetch remote catalog.json (HTTP ${res.status})`);
  }
  const parsed = (await res.json()) as HubCatalog;
  cachedCatalog = parsed;
  return parsed;
}

export function loadAssetTextSync(filename: "llms.txt" | "catalog.json" | "registry.json"): string | null {
  const dir = resolveAssetsDir();
  if (!dir) return null;
  const direct = path.join(dir, filename);
  if (fs.existsSync(direct)) {
    return fs.readFileSync(direct, "utf8");
  }
  if (filename === "registry.json") {
    const alt = path.join(dir, "r/registry.json");
    if (fs.existsSync(alt)) return fs.readFileSync(alt, "utf8");
  }
  return null;
}

export async function loadAssetText(filename: "llms.txt" | "catalog.json" | "registry.json"): Promise<string> {
  const local = loadAssetTextSync(filename);
  if (local !== null) return local;
  const remotePath = filename === "registry.json" ? "/r/registry.json" : `/${filename}`;
  const res = await fetch(`${REMOTE_ORIGIN}${remotePath}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch remote ${filename} (HTTP ${res.status})`);
  }
  return res.text();
}
