import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <a className={className}>{children}</a>
  ),
}));

import { PhotoCard } from "@/components/visual";

const read = (f: string) => readFileSync(`src/routes/${f}`, "utf8");
const bp = read("blueprint.tsx");

function photoCards(src: string): string[] {
  const out: string[] = [];
  let i = src.indexOf("<PhotoCard");
  while (i !== -1) {
    out.push(src.slice(i, src.indexOf("/>", i) + 2));
    i = src.indexOf("<PhotoCard", i + 1);
  }
  return out;
}

describe("Blueprint captions below photos", () => {
  it("every PhotoCard on Blueprint has captionBelow", () => {
    const cards = photoCards(bp);
    expect(cards.length).toBe(7);
    for (const c of cards) expect(c).toMatch(/\bcaptionBelow\b/);
  });

  it("both Drink ideas cards keep the mocktails free pass", () => {
    const drinks = photoCards(bp).filter((c) => c.includes('to="/mocktails"'));
    expect(drinks.length).toBe(2);
    for (const c of drinks) expect(c).toContain('state={freePassState("/mocktails")}');
  });

  it("the banner text is not in an absolute overlay", () => {
    const i = bp.indexOf("Decide now, not there.</p>");
    const block = bp.slice(bp.lastIndexOf("<div", i), i);
    expect(block).not.toContain("absolute");
    const section = bp.slice(bp.lastIndexOf("<section", i), i);
    expect(section).not.toContain("scrim");
  });

  it("no other screen uses captionBelow", () => {
    for (const f of ["activities.tsx", "confidence.tsx", "gameday.tsx", "index.tsx", "pick.tsx", "plans.tsx", "profile.tsx", "triggers.tsx"]) {
      expect(read(f)).not.toContain("captionBelow");
    }
  });

  it("captionBelow puts text in a solid strip with no scrim", () => {
    const html = renderToStaticMarkup(<PhotoCard captionBelow to="/x" image="/a.jpg" title="T1" caption="C1" />);
    expect(html).not.toContain("scrim");
    const textDiv = html.slice(html.lastIndexOf("<div", html.indexOf("T1")), html.indexOf("T1"));
    expect(textDiv).toContain("bg-surface");
    expect(textDiv).not.toContain("absolute");
    expect(html).not.toMatch(/truncate|line-clamp/);
  });

  it("default PhotoCard keeps the scrim and overlaid text", () => {
    const html = renderToStaticMarkup(<PhotoCard to="/x" image="/a.jpg" title="T1" caption="C1" />);
    expect(html).toContain("scrim");
    const textDiv = html.slice(html.lastIndexOf("<div", html.indexOf("T1")), html.indexOf("T1"));
    expect(textDiv).toContain("absolute inset-x-0 bottom-0");
  });
});
