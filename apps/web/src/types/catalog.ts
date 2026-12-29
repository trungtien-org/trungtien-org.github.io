export type Locale = "vi" | "en";
export type ColorMode = "light" | "dark";

export type RoutePage = "home" | "explore" | "themes" | "compare" | "mcp" | "not-found";

export interface ThemeEntry {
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

export interface LibraryEntry {
  slug: string;
  name: string;
  version: string;
  category: string;
  badge: string;
  badgeVi: string;
  tagline: string;
  taglineVi: string;
  highlights: string[];
  highlightsVi: string[];
  bestFor: string[];
  bestForVi: string[];
  wcag: string;
  license: string;
  providerSlug: string;
  styleSlug: string;
  itemCount: number;
  foundationCount: number;
  uiCount: number;
  blockCount: number;
  iconCount: number;
  studiosCount: number;
  templatesCount: number;
  skillCount: number;
  themeCount: number;
  themes: ThemeEntry[];
  liveUrl: string;
  repoUrl: string;
  registryUrl: string;
  llmsUrl: string;
  quickAddCmd: string;
  heroImage: string;
  previewImages: string[];
}

export interface CatalogItem {
  id: string;
  lib: string;
  libName: string;
  slug: string;
  type: "registry:style" | "registry:ui" | "registry:block" | string;
  group: "foundation" | "ui" | "block";
  title: string;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  installCmd: string;
  cliCmd: string;
  docsUrl: string;
  jsonUrl: string;
}

export interface SkillEntry {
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

export interface ComparisonVariant {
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
}

export interface ComparisonGroup {
  key: string;
  label: string;
  labelVi: string;
  summary: string;
  summaryVi: string;
  entries: ComparisonVariant[];
}

export interface CatalogData {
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
  libraries: LibraryEntry[];
  themes: ThemeEntry[];
  skills: SkillEntry[];
  comparisons: ComparisonGroup[];
  items: CatalogItem[];
}
