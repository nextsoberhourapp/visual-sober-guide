import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { libraryIdeas } from "@/lib/library/shared";
import { GP_LIBRARY_PLAYS } from "@/lib/library/game-plan";
import coffee from "@/assets/coffee.jpg";
import tea from "@/assets/activities/tea-aisle.jpg.asset.json";
import park from "@/assets/home/near-me.jpg.asset.json";
import host from "@/assets/activities/host-mocktails.jpg.asset.json";
import { CALM_CARD } from "@/lib/calm-card";

describe("December 9 approved photo assignments", () => {
  it("d-new-tea exclusively uses the new 1024×768 tea-aisle JPG under 300 KB", () => {
    expect(libraryIdeas.filter((idea) => idea.image === tea.url).map((idea) => idea.id)).toEqual(["d-new-tea"]);
    expect(tea.original_filename).toBe("tea-aisle.jpg");
    expect(tea.size).toBeLessThan(300000);
  });
  it("d-cold-brew keeps coffee", () => {
    expect(libraryIdeas.find((idea) => idea.id === "d-cold-brew")?.image).toBe(coffee);
  });
  it("gp-mocktail-round resolves to host-mocktails rather than calm", () => {
    const play = GP_LIBRARY_PLAYS.find((idea) => idea.id === "gp-mocktail-round");
    expect(play?.image).toBe("hostMocktails");
    const route = readFileSync("src/routes/game-plan.tsx", "utf8");
    expect(route).toContain('import hostMocktailsImg from "@/assets/activities/host-mocktails.jpg.asset.json"');
    expect(route).toContain("hostMocktails: hostMocktailsImg.url");
    expect(route).toContain("calm: CALM_CARD");
    expect(host.url).not.toBe(CALM_CARD);
  });
  it("Near me uses the new JPG under 300 KB with the original wrapper retained", () => {
    const route = readFileSync("src/routes/index.tsx", "utf8");
    expect(route).toContain('import nearMeAsset from "@/assets/home/near-me.jpg.asset.json"');
    expect(route).toContain("const nearbyImg = nearMeAsset.url");
    expect(park.original_filename).toBe("near-me.jpg");
    expect(park.size).toBeLessThan(300000);
  });
});