import { describe, it, expect } from "vitest";
import { photoFor } from "@/lib/activity-photo";
import faith from "@/assets/faith.jpg";
import walk from "@/assets/walk.jpg";
import drive from "@/assets/drive.jpg";
import support from "@/assets/support.jpg";
import stretch from "@/assets/stretch.jpg";
import mocktails from "@/assets/mocktails.jpg";
import coffee from "@/assets/coffee.jpg";
import golf from "@/assets/golf.jpg";
import outside from "@/assets/outside.jpg";
import gym from "@/assets/gym.jpg";
import art from "@/assets/art.jpg";
import animals from "@/assets/animals.jpg";
import { categoryImages, suggestions } from "@/lib/activity-images";
import { libraryIdeas } from "@/lib/library/shared";
import builtinImages from "./fixtures/builtin-images.json";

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

describe("whole-word matching", () => {
  it.each(["Practice a new skill", "Skin care routine", "Sketch a plant", "Skip rope for ten minutes"])(
    "%s never gets the skiing photo", (t) => expect(photoFor(t, undefined, "quiet")).not.toBe(outside));
  it("Skin care does not match car", () => expect(photoFor("Skin care routine", undefined, "quiet")).toBe(categoryImages.quiet));
  it("Carpet does not match pet", () => expect(photoFor("Carpet picnic indoors", undefined, "quiet")).toBe(categoryImages.quiet));
  it("Restart does not match rest", () => expect(photoFor("Restart the evening", undefined, "creative")).toBe(categoryImages.creative));
  it("case and accents ignored", () => expect(photoFor("TRY A CAFÉ LATTE", undefined, "quiet")).toBe(coffee));
  it("Skip rope -> quiet fallback, not outside", () => expect(photoFor("Skip rope for ten minutes", undefined, "quiet")).toBe(categoryImages.quiet));
});

describe("golf", () => {
  it.each(["Hit a driving range", "Hit a bucket of balls at the driving range", "Play mini golf", "Book a tee time", "Golf practice"])(
    "%s -> golf", (t) => expect(photoFor(t, undefined, "quiet")).toBe(golf));
  it.each(["Drive home the long way", "Scenic drive to the lake", "Drive somewhere with a view"])(
    "%s -> drive", (t) => expect(photoFor(t, undefined, "outside")).toBe(drive));
  it("faith golf keeps faith photo", () => expect(photoFor("Pray at the driving range", undefined, "faith")).toBe(faith));
});

describe("adventures and kept matches", () => {
  it.each(["Go kayaking on the lake", "Rent a paddleboard", "Paddle a canoe", "Try horseback riding", "Ride a zip line", "Go skiing", "Go snowboarding"])(
    "%s -> outside", (t) => expect(photoFor(t, undefined, "move")).toBe(outside));
  it.each(["Hit the batting cages", "Try rock climbing"])("%s -> gym", (t) => expect(photoFor(t, undefined, "social")).toBe(gym));
  it.each(["Visit an arcade", "Do an escape room", "Play laser tag", "Race go-karts", "Jump at a trampoline park"])(
    "%s -> section fallback", (t) => expect(photoFor(t, undefined, "creative")).toBe(categoryImages.creative));
  it.each(["Bake cookies", "Baking night", "Cooking something new"])("%s -> kitchen", (t) => expect(photoFor(t, undefined, "creative")).toBe(mocktails));
  it.each(["Repaint a chair", "Paint a small canvas"])("%s -> art", (t) => expect(photoFor(t, undefined, "quiet")).toBe(art));
  it.each(["Repot your plants", "Plant care hour", "Garden for a bit"])("%s -> outside", (t) => expect(photoFor(t, undefined, "quiet")).toBe(outside));
  it("petting zoo -> animals", () => expect(photoFor("Visit a petting zoo", undefined, "outside")).toBe(animals));
});

describe("built-in photos unchanged", () => {
  it("every built-in keeps its assigned photo", () => {
    const now: Record<string, string> = {};
    for (const s of [...suggestions, ...libraryIdeas]) now[s.id] = String(s.image).split("/").pop()!.replace(/\?.*$/, "");
    expect(now).toEqual(builtinImages);
  });
});
