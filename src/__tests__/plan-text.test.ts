import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildPlanText, type PlanTextInput } from "@/lib/plan-text";

const input: PlanTextInput = {
  windowLabel: "Tonight",
  ideas: [{ title: "Walk", caption: "Fresh air" }],
  drink: { name: "Berry spritz", build: "Soda and berries" },
  hasPerson: true,
};

describe("Blueprint spoken plan never includes Google Places content", () => {
  it("keeps today's wording", () => {
    expect(buildPlanText(input)).toBe(
      "Your plan for tonight. Walk. Fresh air Something to drink: Berry spritz. Soda and berries. If it gets loud, text your trusted person. Ride home: Uber or Lyft.",
    );
  });

  it("drops place fields even if smuggled into the input", () => {
    const place = {
      name: "SENTINEL_PLACE_NAME",
      address: "SENTINEL_ADDR",
      phone: "SENTINEL_PHONE",
      website: "SENTINEL_WEB",
      mapsUri: "SENTINEL_MAPS",
      description: "SENTINEL_TYPE",
      hours: "SENTINEL_HOURS",
      photo: "SENTINEL_PHOTO",
    };
    const text = buildPlanText({
      ...input,
      ...({ places: [place], place } as object),
    } as PlanTextInput);
    for (const v of Object.values(place)) expect(text).not.toContain(v);
  });

  it("Blueprint builds spoken text only through buildPlanText, without places", () => {
    const src = readFileSync("src/routes/blueprint.tsx", "utf8");
    const call = src.slice(
      src.indexOf("buildPlanText({"),
      src.indexOf("});", src.indexOf("buildPlanText({")),
    );
    expect(call).not.toMatch(/places|nearby|\bp\./);
    expect(src).toMatch(/<SpeakButton text=\{planText\}/);
  });
});
