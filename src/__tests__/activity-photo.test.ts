import { describe, it, expect } from "vitest";
import { photoFor } from "@/lib/activity-photo";
import faith from "@/assets/faith.jpg";
import walk from "@/assets/walk.jpg";
import drive from "@/assets/drive.jpg";
import support from "@/assets/support.jpg";
import stretch from "@/assets/stretch.jpg";
import mocktails from "@/assets/mocktails.jpg";
import coffee from "@/assets/coffee.jpg";

describe("faith photo priority", () => {
  it("psalm + water -> faith", () => expect(photoFor("Read one short psalm", "Pour a glass of water first", "faith")).toBe(faith));
  it("verse + tea -> faith", () => expect(photoFor("Read a verse", "Make a cup of tea", "faith")).toBe(faith));
  it("verse and sip water -> faith", () => expect(photoFor("Read a verse and sip water", undefined, "faith")).toBe(faith));
  it.each(["Grab a drink", "Follow a recipe", "Sit in the kitchen"])("prayer + %s -> faith", (fs) =>
    expect(photoFor("Say a short prayer", fs, "faith")).toBe(faith));
  it.each(["Call on God", "Walk with God", "Take a step of faith", "Faith for the road ahead", "Someone needs prayer", "A quiet church reflection"])(
    "%s -> faith", (t) => expect(photoFor(t, undefined, "faith")).toBe(faith));
  it("first-step walking/driving cannot override", () =>
    expect(photoFor("Read a psalm", "Walk outside and drive to the park", "faith")).toBe(faith));
  it("Go for a prayer walk -> walk", () => expect(photoFor("Go for a prayer walk", undefined, "faith")).toBe(walk));
  it("Pray while you walk -> walk", () => expect(photoFor("Pray while you walk", undefined, "faith")).toBe(walk));
  it("Call a friend from church -> support", () => expect(photoFor("Call a friend from church", undefined, "faith")).toBe(support));
  it("Text your sponsor a verse -> support", () => expect(photoFor("Text your sponsor a verse", undefined, "faith")).toBe(support));
  it("Drive to a quiet church -> drive", () => expect(photoFor("Drive to a quiet church", undefined, "faith")).toBe(drive));
  it("stretch -> stretch", () => expect(photoFor("Stretch and pray", undefined, "faith")).toBe(stretch));
});

describe("non-faith unchanged", () => {
  it("drink -> mocktails", () => expect(photoFor("Make a fancy drink", "Mix soda and lemon", "home" as never)).toBe(mocktails));
  it.each(["Brew coffee slowly", "Pull an espresso"])("%s -> coffee", (t) => expect(photoFor(t, undefined, "home" as never)).toBe(coffee));
});
