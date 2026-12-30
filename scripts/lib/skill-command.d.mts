export interface SkillLibrarySpec {
  slug: string;
  name: string;
  cliPackage?: string;
}

export interface RawSkillEntry {
  name?: string;
  id?: string;
  slug?: string;
  title?: string;
  titleVi?: string;
  summary?: string;
  summaryVi?: string;
  description?: string;
  category?: string;
  tags?: string[];
  path?: string;
}

export interface NormalizedSkillEntry {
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

export function resolveCliPackageName(spec: SkillLibrarySpec, localDir?: string): string;
export function buildSkillInstallCmd(cliPackage: string, skillName: string): string;
export function normalizeLibrarySkills(
  spec: SkillLibrarySpec,
  skillsRaw: RawSkillEntry[] | { skills?: RawSkillEntry[] },
  cliPackage?: string,
): NormalizedSkillEntry[];
