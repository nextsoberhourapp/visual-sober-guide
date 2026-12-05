import { describe, it, expect } from "vitest";
import { libraryIdeas } from "@/lib/library/shared";
import { GP_LIBRARY_PLAYS } from "@/lib/library/game-plan";
import snackDutyTableImg from "@/assets/activities/snack-duty-table.jpg.asset.json";
import stadiumFoodRunImg from "@/assets/activities/stadium-food-run.jpg.asset.json";

describe("Dec 5 snack photos", () => {
  it("Run snack duty uses its own photo only", () => {
    expect(libraryIdeas.filter((x) => x.image === snackDutyTableImg.url).map((x) => x.id)).toEqual(["gd-snack-duty"]);
  });
  it("only Do the food run uses the stadium photo", () => {
    expect(GP_LIBRARY_PLAYS.filter((p) => p.image === "stadiumFoodRun").map((p) => p.id)).toEqual(["gp-food-run"]);
  });
  it("the stadium photo is on Take snacks to your meeting and no other library card", () => {
    expect(libraryIdeas.filter((x) => x.image === stadiumFoodRunImg.url).map((x) => x.id)).toEqual(["gd-take-snacks"]);
  });
});
