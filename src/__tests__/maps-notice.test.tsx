import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MapsLocationNotice, MAPS_LOCATION_NOTICE } from "@/components/MapsLocationNotice";

const SCREENS = {
  nearby: "src/routes/nearby.tsx",
  animals: "src/routes/animals.tsx",
  confidence: "src/routes/confidence.tsx",
  blueprint: "src/routes/blueprint.tsx",
};

describe("location notice before every Maps search", () => {
  it("renders the exact sentence", () => {
    expect(MAPS_LOCATION_NOTICE).toBe(
      "Your exact location and the search go through our server to Google Maps.",
    );
    expect(renderToStaticMarkup(<MapsLocationNotice />)).toContain(MAPS_LOCATION_NOTICE);
  });

  // Source check (no browser test setup in this project): the notice is rendered
  // before the button that triggers the location request.
  for (const [name, file] of Object.entries(SCREENS)) {
    it(`${name}: notice appears before the location button`, () => {
      const src = readFileSync(file, "utf8");
      const notice = src.indexOf("<MapsLocationNotice />");
      const button = src.indexOf("onClick={requestLocation}", notice);
      expect(notice).toBeGreaterThan(-1);
      expect(button).toBeGreaterThan(notice);
    });
  }

  it("Meetings mode uses the same Find Nearby screen and notice", () => {
    const src = readFileSync(SCREENS.nearby, "utf8");
    expect(src).toContain('k === "meetings"');
    expect(src).toContain("<MapsLocationNotice />");
  });

  it("Blueprint never silently uses an already-granted location", () => {
    const src = readFileSync(SCREENS.blueprint, "utf8");
    expect(src).not.toContain("permissions");
    expect(src.match(/getCurrentPosition/g)?.length).toBe(1);
    expect(src.indexOf("getCurrentPosition")).toBeGreaterThan(src.indexOf("const requestLocation"));
  });
});
