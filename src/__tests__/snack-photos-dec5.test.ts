import { describe, it, expect } from "vitest";
import { libraryIdeas } from "@/lib/library/shared";
import { GP_LIBRARY_PLAYS } from "@/lib/library/game-plan";
import snackDutyTableImg from "@/assets/activities/snack-duty-table.jpg.asset.json";

describe("Dec 5 snack photos", () => {
  it("Run snack duty uses its own photo only", () => {
    expect(libraryIdeas.filter((x) => x.image === snackDutyTableImg.url).map((x) => x.id)).toEqual(["gd-snack-duty"]);
  });
  it("only Do the food run uses the stadium photo", () => {
    expect(GP_LIBRARY_PLAYS.filter((p) => p.image === "stadiumFoodRun").map((p) => p.id)).toEqual(["gp-food-run"]);
  });
});
