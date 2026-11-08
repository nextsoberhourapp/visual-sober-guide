import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync("src/routes/confidence.tsx", "utf8");
const start = src.indexOf("function CluesChemistryTeaser()");
const teaser = src.slice(start, src.indexOf("function Confidence()"));

describe("Clues & Chemistry coming-soon teaser", () => {
  it("sits after the Built-In Deck and before Sober date ideas, once", () => {
    const deck = src.indexOf("<BuiltInDeck ");
    const tease = src.indexOf("<CluesChemistryTeaser />");
    const ideas = src.indexOf("<SectionTitle>Sober date ideas</SectionTitle>");
    expect(start).toBeGreaterThan(-1);
    expect(deck).toBeLessThan(tease);
    expect(tease).toBeLessThan(ideas);
    expect(src.split("<CluesChemistryTeaser />").length - 1).toBe(1);
  });

  it("shows the image, COMING SOON banner, title and a What is this? toggle", () => {
    expect(src).toContain('import cluesChemistryImg from "@/assets/clues-chemistry.jpg";');
    expect(teaser).toContain("src={cluesChemistryImg}");
    expect(teaser).toContain("COMING SOON");
    expect(teaser).toContain("Clues & Chemistry</h2>");
    expect(teaser).toContain("What is this?");
    expect(teaser).toContain("aria-expanded={open}");
    expect(teaser).toContain("hidden={!open}");
  });

  it("uses the exact approved explanation", () => {
    expect(src).toContain(
      '"Clues & Chemistry is a coming-soon real-world clue-based adventure inside Next Sober Hour. Follow clues to interesting public places, build sober confidence, and choose whether you want to explore on your own or be open to meeting another adult along the way. No surprise matches. No pressure. Human connection is always optional. This feature is not live yet."',
    );
  });

  it("is informational only: no navigation, server calls, location or saved data", () => {
    for (const forbidden of ["navigate", "useServerFn", "Link", "href", "geolocation", "localStorage", "save", "fetch("]) {
      expect(teaser).not.toContain(forbidden);
    }
  });
});
