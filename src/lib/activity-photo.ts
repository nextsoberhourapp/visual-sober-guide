import steps from "@/assets/steps.jpg";
import walk from "@/assets/walk.jpg";
import outside from "@/assets/outside.jpg";
import breathe from "@/assets/breathe.jpg";
import stretch from "@/assets/stretch.jpg";
import gym from "@/assets/gym.jpg";
import drive from "@/assets/drive.jpg";
import ride from "@/assets/ride.jpg";
import leave from "@/assets/leave.jpg";
import mocktails from "@/assets/mocktails.jpg";
import coffee from "@/assets/coffee.jpg";
import support from "@/assets/support.jpg";
import bowling from "@/assets/bowling.jpg";
import faith from "@/assets/faith.jpg";
import animals from "@/assets/animals.jpg";
import dogpark from "@/assets/dogpark.jpg";
import art from "@/assets/art.jpg";
import gameday from "@/assets/gameday.jpg";
import { categoryImages } from "./activity-images";
import type { Category } from "./profile";

/** Keyword groups, most specific first. First match wins. */
const rules: { photo: string; words: string[] }[] = [
  { photo: dogpark, words: ["dog park", "walk the dog", "leash"] },
  { photo: animals, words: ["dog", "cat", "pet", "puppy", "kitten", "shelter", "animal"] },
  { photo: gameday, words: ["game", "quarter", "halftime", "stadium", "tailgate", "inning", "team"] },
  { photo: ride, words: ["rideshare", "call a ride", "catch a ride", "ride home", "uber", "lyft", "taxi", "get home safe"] },
  { photo: leave, words: ["leave", "exit", "head out", "step away", "excuse"] },
  { photo: drive, words: ["drive", "car", "windows down", "road"] },
  { photo: coffee, words: ["coffee", "espresso", "latte", "tea"] },
  { photo: mocktails, words: ["drink", "mocktail", "spritz", "fizz", "soda", "juice", "water", "lemon", "cook", "kitchen", "recipe"] },
  { photo: steps, words: ["step", "steps", "sidewalk", "block", "stroll", "pace"] },
  { photo: walk, words: ["walk", "walking", "hike"] },
  { photo: outside, words: ["outside", "outdoor", "fresh air", "porch", "park", "sun", "trail", "sky"] },
  { photo: gym, words: ["gym", "lift", "weights", "run", "push-up", "pushup", "workout", "sweat", "burn"] },
  { photo: stretch, words: ["stretch", "yoga", "floor", "shoulders", "mobility"] },
  { photo: breathe, words: ["breath", "breathe", "inhale", "pause", "calm", "wave", "sit still", "quiet", "rest", "close your eyes", "meditate"] },
  { photo: faith, words: ["pray", "prayer", "scripture", "verse", "church", "god", "gratitude", "thank"] },
  { photo: support, words: ["call", "text", "friend", "someone", "buddy", "sponsor", "family", "meeting"] },
  { photo: bowling, words: ["bowling", "arcade", "group", "people", "meet up", "hang out", "party"] },
  { photo: art, words: ["paint", "sketch", "draw", "write", "journal", "music", "playlist", "guitar", "photo", "build", "craft"] },
];

/** Pick the photo that best matches what an activity actually asks the user to do. */
export function photoFor(
  title: string,
  firstStep: string | undefined,
  cat: Category | undefined,
): string {
  const text = `${title ?? ""} ${firstStep ?? ""}`.toLowerCase();
  for (const r of rules) {
    if (r.words.some((w) => text.includes(w))) return r.photo;
  }
  return (cat && categoryImages[cat]) || categoryImages.outside;
}
