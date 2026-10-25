import { describe, expect, it } from "vitest";
import { findSecularBySource, secularLines } from "@/lib/secular-quotes";
import { readFileSync } from "node:fs";

const NEW: Record<string, string> = {
  "Idea to try: breathing": "Some people find that slow breathing with a longer exhale helps them feel calmer.",
  "Idea to try: naming the feeling": "Putting a feeling into plain words tends to lower how strong it feels.",
  "Idea to try: cool water": "Some people find a splash of cool water helps them feel calmer.",
  "Idea to try: riding it out": "Strong feelings often rise and then ease. Doing something else for a while can help you get through the moment.",
  "Idea to try: a short walk": "A short walk can be a simple way to change your surroundings and reset the moment.",
  "Idea to try: a new room": "Changing rooms can change how a moment feels.",
  "Idea to try: busy hands": "Doing something with your hands can give your mind somewhere else to go.",
  "Idea to try: helping someone": "Many people find that helping someone else helps them feel a little better too.",
  "Idea to try: daylight": "Getting outside in daylight can be a simple way to change your environment and start the day differently.",
};

describe("secular labels", () => {
  const all = secularLines.map((s) => ({ text: s.text, source: s.source }));

  for (const [label, text] of Object.entries(NEW)) {
    it(`${label} resolves to its exact stored line`, () => {
      expect(findSecularBySource(label, all)?.text).toBe(text);
    });
  }

  it("labels are unique and none claim research", () => {
    const src = secularLines.map((s) => s.source);
    const tries = src.filter((x) => x.startsWith("Idea to try"));
    expect(tries.length).toBe(9);
    expect(new Set(tries).size).toBe(9);
    for (const s of src) expect(s).not.toMatch(/research/i);
  });

  it("science lines make no strong body claims", () => {
    const bad = /heart rate|reliably|proven|studies show|better than|for a couple of hours|\b\d+[- ]?minutes?\b|twenty minutes/i;
    for (const s of secularLines.filter((x) => !x.verbatim)) expect(s.text).not.toMatch(bad);
  });

  it("backup cards avoid craving, urge and shot words", () => {
    const bad = /\b(cravings?|urges?|shots?)\b/i;
    for (const f of ["src/lib/secular-fallbacks.ts", "src/lib/faith-fallbacks.ts"]) {
      const src = readFileSync(f, "utf8");
      const vals = [...src.matchAll(/(?:title|why): "((?:[^"\\]|\\.)*)"/g)].map((m) => m[1] ?? "");
      expect(vals.length).toBeGreaterThan(10);
      expect(vals.filter((v) => bad.test(v))).toEqual([]);
    }
  });
});
