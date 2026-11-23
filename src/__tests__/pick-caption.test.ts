import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("pick big card caption", () => {
  it("is not muted gray, keeps size and animation", () => {
    const src = readFileSync(join(process.cwd(), "src/routes/pick.tsx"), "utf8");
    const m = src.match(/<p\s+className="([^"]*)"[^>]*>\s*\{current\.caption\}/);
    expect(m).not.toBeNull();
    const cls = m![1]!;
    expect(cls).not.toContain("text-muted-foreground");
    expect(cls).toContain("text-xs");
    expect(cls).toContain("animate-rise-in");
  });
});
