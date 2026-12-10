import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CLUES_CHEMISTRY_INFO } from "@/lib/clues-chemistry";

const home = readFileSync("src/routes/index.tsx", "utf8");
const pair = readFileSync("src/components/HomeFeaturedPair.tsx", "utf8");
const clues = pair.slice(pair.indexOf('id="featured-clues"'));

describe("Clues & Chemistry coming-soon card on Home", () => {
  it("appears on Home exactly once", () => {
    expect(home.split("<HomeFeaturedPair />").length - 1).toBe(1);
    expect(pair.split("{CLUES_CHEMISTRY_INFO}").length - 1).toBe(1);
  });

  it("uses the exact approved explanation, including the not-live line", () => {
    expect(CLUES_CHEMISTRY_INFO).toBe(
      "Clues & Chemistry is a coming-soon real-world clue-based adventure inside Next Sober Hour. Follow clues to interesting public places, build sober confidence, and choose whether you want to explore on your own or be open to meeting another adult along the way. No surprise matches. No pressure. Human connection is always optional. This feature is not live yet.",
    );
    expect(CLUES_CHEMISTRY_INFO).toContain("This feature is not live yet.");
  });

  it("shows COMING SOON labels and toggles with aria-expanded/aria-controls", () => {
    expect(pair).toContain('"COMING SOON"');
    expect(clues).toContain("COMING SOON");
    expect(clues).toContain("Coming soon to Plus");
    expect(pair).toContain("aria-expanded={open === k}");
    expect(pair).toContain("aria-controls={`featured-${k}`}");
  });

  it("is informational only: no navigation, server calls, location or saved data", () => {
    for (const forbidden of ["navigate", "useServerFn", "<Link", "href", "geolocation", "localStorage", "fetch("]) {
      expect(clues).not.toContain(forbidden);
    }
  });

  it("is no longer on Dating & confidence", () => {
    const conf = readFileSync("src/routes/confidence.tsx", "utf8");
    expect(conf).not.toMatch(/CluesChemistry|CLUES_CHEMISTRY_INFO|clues-chemistry/);
  });
});
