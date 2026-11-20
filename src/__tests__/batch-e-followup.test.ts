import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { Pic } from "@/components/visual";
import { CALM_CARD } from "@/lib/calm-card";

const src = (p: string) => readFileSync(`src/${p}`, "utf8");
const line = (file: string, value: string) =>
  src(file).split("\n").find((l) => l.includes(`value: "${value}"`)) ?? "";

describe("Batch E follow-up: calm icons keep the same choices", () => {
  it.each([
    ["routes/game-plan.tsx", "at a sports bar", 'label: "Sports bar"', "Tv"],
    ["routes/game-plan.tsx", "everyone around me is drinking", 'label: "Everyone is"', "Users"],
    ["routes/moment.tsx", "a restaurant or bar", 'label: "Restaurant or bar"', "Utensils"],
    ["routes/moment.tsx", "yes, it is right here", 'label: "Yes"', "Hand"],
    ["routes/myself.tsx", "Craving", 'label: "Want a drink"', "Waves"],
  ])("%s %s keeps value + label and uses %s", (file, value, label, icon) => {
    const l = line(file, value);
    expect(l).toContain(label);
    expect(l).toContain(`icon: ${icon}`);
  });

  it("no alcohol or alarming icon is imported anywhere on these screens", () => {
    for (const f of ["routes/game-plan.tsx", "routes/moment.tsx", "routes/myself.tsx"]) {
      expect(src(f)).not.toMatch(/\b(Beer|Wine|Martini|TriangleAlert|AlertTriangle)\b/);
    }
  });

  it("Myself 'Want a drink' still routes to the drink category", () => {
    expect(line("routes/myself.tsx", "Craving")).toContain('cat: "drink"');
  });

  it("I NEED HELP NOW headline and 15/30/60 times are unchanged", () => {
    const home = src("routes/index.tsx");
    expect(home).toContain("I NEED HELP NOW.");
    for (const m of ["15", "30", "60"]) expect(home).toContain(m);
  });

  it("party-cup and cocktail photos are no longer imported", () => {
    expect(src("lib/activity-images.ts")).not.toContain("@/assets/gameday.jpg");
    expect(src("lib/library/shared.ts")).not.toMatch(/@\/assets\/(gameday|mocktails)\.jpg/);
  });

  it("an empty picture renders the teal card, never an <img>", () => {
    const html = renderToStaticMarkup(createElement(Pic, { src: CALM_CARD, className: "h-10" }));
    expect(html).not.toContain("<img");
    expect(html).toContain("data-calm-card");
  });
});
