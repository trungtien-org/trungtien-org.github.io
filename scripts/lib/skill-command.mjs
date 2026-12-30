import fs from "node:fs";
import path from "node:path";

/**
 * Resolve the real CLI package name for a child library.
 * Reads `<localDir>/packages/cli/package.json` when available, otherwise falls
 * back to `spec.cliPackage` or `@trungtien-org/<slug>-cli`.
 */
export function resolveCliPackageName(spec, localDir) {
  if (localDir) {
    const cliPkgPath = path.join(localDir, "packages/cli/package.json");
    if (fs.existsSync(cliPkgPath)) {
      const cliPkg = JSON.parse(fs.readFileSync(cliPkgPath, "utf8"));
      if (typeof cliPkg?.name === "string" && cliPkg.name.trim()) {
        return cliPkg.name.trim();
      }
    }
  }
  if (typeof spec?.cliPackage === "string" && spec.cliPackage.trim()) {
    return spec.cliPackage.trim();
  }
  return `@trungtien-org/${spec.slug}-cli`;
}

/**
 * Build the canonical skill install command matching each library CLI's
 * `skill add <name>` subcommand syntax.
 */
export function buildSkillInstallCmd(cliPackage, skillName) {
  return `npx ${cliPackage} skill add ${skillName}`;
}

/**
 * Normalize raw child `skills/catalog.json` entries into the Hub catalog schema.
 */
export function normalizeLibrarySkills(spec, skillsRaw, cliPackage) {
  const arr = Array.isArray(skillsRaw) ? skillsRaw : skillsRaw?.skills || [];
  const pkgName = cliPackage || resolveCliPackageName(spec);
  return arr.map((s) => {
    const name = s.name || s.id || s.slug;
    const title = s.title || name;
    const titleVi = s.titleVi || title;
    const summary = s.summary || s.description || "";
    const summaryVi = s.summaryVi || summary;
    const category = s.category || (Array.isArray(s.tags) && s.tags[0]) || "core";
    const tags = Array.isArray(s.tags) ? s.tags : [category];
    const relPath = s.path || `${name}/SKILL.md`;
    return {
      id: `${spec.slug}/${name}`,
      lib: spec.slug,
      libName: spec.name,
      name,
      title,
      titleVi,
      summary,
      summaryVi,
      category,
      tags,
      installCmd: buildSkillInstallCmd(pkgName, name),
      repoUrl: `https://github.com/trungtien-org/${spec.slug}/blob/main/skills/${relPath}`,
    };
  });
}
