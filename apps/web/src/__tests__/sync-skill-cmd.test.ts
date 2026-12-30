import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildSkillInstallCmd,
  normalizeLibrarySkills,
  resolveCliPackageName,
} from "../../../../scripts/lib/skill-command.mjs";

const tempDirs: string[] = [];

function makeFixtureRepo(cliPkgName?: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hub-skill-cmd-fixture-"));
  tempDirs.push(dir);
  if (cliPkgName) {
    const cliDir = path.join(dir, "packages", "cli");
    fs.mkdirSync(cliDir, { recursive: true });
    fs.writeFileSync(
      path.join(cliDir, "package.json"),
      JSON.stringify({ name: cliPkgName, version: "1.0.0" }, null, 2),
      "utf8",
    );
  }
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("sync-catalog skill CLI package resolution (regression)", () => {
  it("reads @nibble-ui/cli from local packages/cli/package.json instead of hardcoding @trungtien-org/nibble-ui-cli", () => {
    const nibbleDir = makeFixtureRepo("@nibble-ui/cli");
    const spec = { slug: "nibble-ui", name: "Nibble UI", cliPackage: "@nibble-ui/cli" };

    const cliPkg = resolveCliPackageName(spec, nibbleDir);
    expect(cliPkg).toBe("@nibble-ui/cli");

    const skills = normalizeLibrarySkills(
      spec,
      {
        skills: [
          {
            name: "nbl-pixel-dither",
            slug: "pixel-dither",
            title: "Bayer 4×4 Dithering",
            titleVi: "Dither Bayer 4×4",
            summary: "Generate Bayer 4×4 ramps",
            summaryVi: "Tạo dải màu Bayer 4×4",
            category: "pixel-art",
            path: "skills/nbl-pixel-dither/SKILL.md",
            tags: ["bayer", "dither"],
          },
        ],
      },
      cliPkg,
    );

    expect(skills).toHaveLength(1);
    expect(skills[0]).toEqual({
      id: "nibble-ui/nbl-pixel-dither",
      lib: "nibble-ui",
      libName: "Nibble UI",
      name: "nbl-pixel-dither",
      title: "Bayer 4×4 Dithering",
      titleVi: "Dither Bayer 4×4",
      summary: "Generate Bayer 4×4 ramps",
      summaryVi: "Tạo dải màu Bayer 4×4",
      category: "pixel-art",
      tags: ["bayer", "dither"],
      installCmd: "npx @nibble-ui/cli skill add nbl-pixel-dither",
      repoUrl: "https://github.com/trungtien-org/nibble-ui/blob/main/skills/skills/nbl-pixel-dither/SKILL.md",
    });
    expect(skills[0].installCmd).not.toContain("@trungtien-org/nibble-ui-cli");
  });

  it("falls back to spec.cliPackage when remote and defaults to @trungtien-org/<slug>-cli for other libraries", () => {
    const emptyDir = makeFixtureRepo();
    expect(
      resolveCliPackageName({ slug: "nibble-ui", name: "Nibble UI", cliPackage: "@nibble-ui/cli" }, emptyDir),
    ).toBe("@nibble-ui/cli");
    expect(resolveCliPackageName({ slug: "gov-ui", name: "Gov UI" }, emptyDir)).toBe(
      "@trungtien-org/gov-ui-cli",
    );

    const govDir = makeFixtureRepo("@trungtien-org/gov-ui-cli");
    const govPkg = resolveCliPackageName({ slug: "gov-ui", name: "Gov UI" }, govDir);
    expect(govPkg).toBe("@trungtien-org/gov-ui-cli");
    expect(buildSkillInstallCmd(govPkg, "gov-ui")).toBe(
      "npx @trungtien-org/gov-ui-cli skill add gov-ui",
    );
  });
});
