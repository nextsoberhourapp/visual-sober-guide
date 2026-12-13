import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { ALWAYS_FREE_ROUTES } from "@/lib/plus-features";

const GATED = ["/gameday", "/game-plan", "/mocktails", "/confidence", "/animals", "/activities", "/find-something"];

/** Every JSX opening tag (brace-aware) that has a to="<gated path>" attribute. */
export function gatedLinkTags(src: string) {
  const out: { path: string; tag: string }[] = [];
  const re = /\bto=["']([^"']+)["']/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const path = m[1]!;
    if (!GATED.includes(path)) continue;
    const start = src.lastIndexOf("<", m.index);
    let depth = 0;
    let end = m.index;
    for (; end < src.length; end++) {
      const ch = src[end];
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
      else if (ch === ">" && depth === 0) break;
    }
    out.push({ path, tag: src.slice(start, end + 1) });
  }
  return out;
}

const FILES = ALWAYS_FREE_ROUTES.filter((r) => r !== "index" && r !== "plus")
  .map((r) => `src/routes/${r}.tsx`)
  .filter((f) => existsSync(f));

describe("free screens never send people to a Plus paywall", () => {
  it("checks real route files", () => {
    expect(FILES.length).toBeGreaterThan(10);
  });
  for (const f of FILES) {
    it(`${f}: links to Plus screens carry a free pass for that screen`, () => {
      for (const { path, tag } of gatedLinkTags(readFileSync(f, "utf8"))) {
        expect(tag, `${f} → ${path}`).toContain(`freePassState("${path}")`);
      }
    });
  }
  it("Triggers Crowd opens I need to leave, not Game day", () => {
    const src = readFileSync("src/routes/triggers.tsx", "utf8");
    expect(src).toMatch(/<PhotoCard to="\/leave"[^>]*title="Crowd"/);
    expect(src).not.toMatch(/to=["']\/gameday["']/);
  });
});
