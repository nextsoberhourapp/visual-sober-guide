import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const css = read("src/styles.css");
const visual = read("src/components/visual.tsx");

function fnBody(src: string, name: string): string {
  const start = src.indexOf(`export function ${name}`);
  expect(start).toBeGreaterThan(-1);
  const next = src.indexOf("export function", start + 10);
  return src.slice(start, next === -1 ? undefined : next);
}

describe("Batch C2", () => {
  it("1. brightness lift applies to scrim photo cards and ListCard pictures", () => {
    expect(css).toMatch(/img\.photo-lift,\s*:is\([^)]*\):has\(> \.scrim, > \.scrim-warm\) > img:not\(\.no-photo-lift\)\s*\{\s*filter: brightness\(1\.12\);/);
    expect(fnBody(visual, "ListCard")).toMatch(/<img[\s\S]*?className="photo-lift /);
    expect(css).toMatch(/oklch\(0\.16 0\.02 250 \/ 0\.75\) 0%,\s*oklch\(0\.16 0\.02 250 \/ 0\.45\) 18%,\s*oklch\(0\.16 0\.02 250 \/ 0\.1\) 40%,\s*oklch\(0\.16 0\.02 250 \/ 0\) 55%/);
    expect(css).toMatch(/oklch\(0\.2 0\.04 55 \/ 0\.75\) 0%,\s*oklch\(0\.2 0\.04 55 \/ 0\.45\) 18%,\s*oklch\(0\.2 0\.04 55 \/ 0\.1\) 40%,\s*oklch\(0\.2 0\.04 55 \/ 0\) 55%/);
  });

  it("2. logo and icons are not brightened", () => {
    const logo = fnBody(visual, "AppLogo");
    expect(logo).not.toContain("photo-lift");
    expect(logo).not.toContain("scrim");
    // Only one image in visual.tsx opts in explicitly (ListCard).
    expect(visual.match(/photo-lift/g)?.length).toBe(1);
  });

  it("3. Game Day uses the three drink photos with no repeated image", () => {
    const gd = read("src/routes/gameday.tsx");
    expect(gd).toMatch(/image: mintLimeSodaImg, title: "Soda \+ lime"/);
    expect(gd).toMatch(/image: lemonadeImg, title: "Frozen lemonade"/);
    expect(gd).toMatch(/image=\{sparklingCitrusImg\} title="Drink swap"/);
    const imports = [...gd.matchAll(/import (\w+) from "@\/assets\/[^"]+\.jpg"/g)].map((m) => m[1] ?? "");
    const paths = [...gd.matchAll(/from "(@\/assets\/[^"]+\.jpg)"/g)].map((m) => m[1]);
    expect(new Set(paths).size).toBe(paths.length);
    for (const name of imports) {
      const uses = gd.match(new RegExp(`(?:image: |image=\\{|src=\\{)${name}\\b`, "g"))?.length ?? 0;
      expect(uses, name).toBe(1);
    }
  });

  it("4. only the approved files changed and no image file changed or added", () => {
    let changed: string[];
    try {
      changed = execSync("git diff --name-only e4dc032 -- src && git ls-files --others --exclude-standard src", { encoding: "utf8" })
        .split("\n").filter(Boolean);
    } catch {
      return; // git unavailable in this environment
    }
    const allowed = new Set([
      "src/styles.css", "src/components/visual.tsx", "src/routes/gameday.tsx",
      "src/routes/nearby.tsx", "src/routes/animals.tsx", "src/routes/stories.tsx",
      "src/__tests__/batch-c2.test.ts", "src/__tests__/batch-c-visual.test.ts",
    ]);
    for (const f of changed) expect(allowed.has(f), f).toBe(true);
    expect(changed.filter((f) => /\.(jpe?g|png|webp|gif|svg|avif)$/i.test(f))).toEqual([]);
  });

  it("6. Google place photos and user story photos are not brightened", () => {
    expect(read("src/routes/nearby.tsx")).toMatch(/src=\{p\.photo\}[\s\S]{0,160}className="no-photo-lift /);
    expect(read("src/routes/animals.tsx")).toMatch(/src=\{p\.photo\}[^>]*className="no-photo-lift /);
    expect(read("src/routes/stories.tsx")).toMatch(/src=\{s\.photo \|\| story\}[\s\S]{0,120}className="no-photo-lift /);
  });
});
