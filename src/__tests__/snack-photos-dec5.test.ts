import { describe, it, expect } from "vitest";
import { libraryIdeas } from "@/lib/library/shared";
import { GP_LIBRARY_PLAYS } from "@/lib/library/game-plan";
import snackDutyTableImg from "@/assets/activities/snack-duty-table-nosign.jpg.asset.json";
import snackDutyTableOldImg from "@/assets/activities/snack-duty-table.jpg.asset.json";
import chairImg from "@/assets/activities/chair-yoga-side-stretch.jpg.asset.json";
import paintImg from "@/assets/activities/painting-class-doodles.jpg.asset.json";
import stadiumFoodRunImg from "@/assets/activities/stadium-food-run.jpg.asset.json";

describe("Dec 5 snack photos", () => {
  it("the snack table photo is on Take snacks to your meeting only", () => {
    expect(libraryIdeas.filter((x) => x.image === snackDutyTableImg.url).map((x) => x.id)).toEqual(["gd-take-snacks"]);
  });
  it("the old sign-bearing snack table photo is on no card", () => {
    expect(libraryIdeas.filter((x) => x.image === snackDutyTableOldImg.url).map((x) => x.id)).toEqual([]);
  });
  it("only Do the food run uses the stadium photo", () => {
    expect(GP_LIBRARY_PLAYS.filter((p) => p.image === "stadiumFoodRun").map((p) => p.id)).toEqual(["gp-food-run"]);
  });
  it("the stadium photo is on Run snack duty and no other library card", () => {
    expect(libraryIdeas.filter((x) => x.image === stadiumFoodRunImg.url).map((x) => x.id)).toEqual(["gd-snack-duty"]);
  });
  it("Gentle or chair yoga has its own stretch photo", () => {
    expect(libraryIdeas.filter((x) => x.image === chairImg.url).map((x) => x.id)).toEqual(["m-yoga-gentle"]);
  });
  it("Fill a page with doodles has the painting class photo", () => {
    expect(libraryIdeas.filter((x) => x.image === paintImg.url).map((x) => x.id)).toEqual(["c-doodle"]);
  });
});
