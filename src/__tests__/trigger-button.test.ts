import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync("src/routes/mocktails.tsx", "utf8");

describe("trigger-safe button placement", () => {
  it("appears once, above the main drink photo, and not in Build or Server views", () => {
    const count = src.split("DRINK-LIKE OPTIONS TRIGGER ME").length - 1;
    expect(count).toBe(1);
    const mainStart = src.indexOf(") : (\n        <>");
    const btn = src.indexOf("DRINK-LIKE OPTIONS TRIGGER ME");
    const photo = src.indexOf("current?.image ?? CALM_CARD");
    expect(btn).toBeGreaterThan(mainStart);
    expect(btn).toBeLessThan(photo);
  });
  it("OFF state uses the violet trigger color, not red, teal or orange", () => {
    expect(src).toContain("bg-trigger");
    const off = src.slice(src.indexOf("bg-trigger") - 200, src.indexOf("bg-trigger") + 100);
    expect(off).not.toMatch(/destructive|grad-warm/);
  });
});
