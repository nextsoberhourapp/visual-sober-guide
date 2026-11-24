import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const src = readFileSync(resolve(__dirname, "../routes/pick.tsx"), "utf8");

describe("/pick first-screen speed", () => {
  it("loads the first card photo eagerly with high priority", () => {
    expect(src).toMatch(/i === 0 && batch === 0\s*\?\s*\{ loading: "eager" as const, fetchPriority: "high" as const \}/);
  });

  it("skips the fade only on the very first card, not when returning to card 1", () => {
    expect(src).toContain('!(firstPaint && i === 0 && batch === 0) && "animate-card-swap"');
    // firstPaint turns off for good after any change of card, batch or category.
    expect(src).toMatch(/!== firstKey\.current\) setFirstPaint\(false\)/);
    expect(src).not.toMatch(/setFirstPaint\(true\)/);
  });

  it("does not start the AI request (and so the AI choice panel) before the first card is shown", () => {
    expect(src).toContain("enabled: ready && firstCardShown");
  });

  it("waits at most 1.5 seconds, and a failed photo never blocks", () => {
    expect(src).toContain("setTimeout(finish, 1500)");
    expect(src).toContain("img.onerror = finish");
    expect(src).toContain("img.onload = finish");
  });

  it("does not wait for people who already answered, or for the calm teal card", () => {
    expect(src).toContain("readAiConsent() !== null || isCalmCard(firstSrc)");
  });

  it("still asks for consent through withAiConsent before any AI call", () => {
    expect(src).toMatch(/withAiConsent\(\s*signal,\s*\(\) => askAi\(/);
  });
});
