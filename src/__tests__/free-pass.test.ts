import { describe, expect, it } from "vitest";
import { freePassState, hasFreePass } from "@/lib/free-pass";

describe("free pass", () => {
  it("opens the screen it names", () => expect(hasFreePass("/faith", freePassState("/faith"))).toBe(true));
  it("is scoped to that one screen", () => {
    expect(hasFreePass("/mocktails", freePassState("/faith"))).toBe(false);
    expect(hasFreePass("/gameday", freePassState("/game-plan"))).toBe(false);
  });
  it("no state (e.g. opened from Home) means no pass", () => {
    expect(hasFreePass("/faith", undefined)).toBe(false);
    expect(hasFreePass("/faith", { key: "abc" })).toBe(false);
  });
  it("Back/Refresh: the same history entry state still opens it", () => {
    const entry = JSON.parse(JSON.stringify({ key: "k1", __TSR_index: 3, ...freePassState("/faith") }));
    expect(hasFreePass("/faith", entry)).toBe(true);
  });
  it("tolerates a trailing slash only", () => expect(hasFreePass("/faith/", freePassState("/faith"))).toBe(true));
});
