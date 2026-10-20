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

/**
 * Faith-only exceptions: a small, explicit, finite phrase allowlist matched
 * against the TITLE only. Anything else in the faith category gets the faith photo.
 */
const faithActions: { photo: string; phrases: string[] }[] = [
  { photo: animals, phrases: ["feed your pet", "pet your dog", "pet your cat", "walk the dog", "care for your pet"] },
  { photo: walk, phrases: ["walk outside", "go for a walk", "walk around", "take a walk", "prayer walk", "pray while you walk"] },
  { photo: drive, phrases: ["drive to", "drive somewhere"] },
  { photo: support, phrases: ["call a friend", "call someone", "call your sponsor", "text a friend", "text someone", "text your sponsor"] },
  { photo: stretch, phrases: ["stretch", "stretching", "yoga"] },
  { photo: gym, phrases: ["workout", "work out", "exercise"] },
  { photo: art, phrases: ["draw", "paint", "sketch", "create art", "make art"] },
];

function hasPhrase(text: string, phrase: string): boolean {
  const i = text.indexOf(phrase);
  if (i < 0) return false;
  const before = (i === 0 ? " " : text[i - 1]) ?? " ";
  const after = text[i + phrase.length] ?? " ";
  if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) return true;
  return hasPhrase(text.slice(i + 1), phrase);
}

export function faithActionPhoto(title: string): string | null {
  const t = (title ?? "").toLowerCase();
  for (const a of faithActions) {
    if (a.phrases.some((p) => hasPhrase(t, p))) return a.photo;
  }
  return null;
}

/** Pick the photo that best matches what an activity actually asks the user to do. */
export function photoFor(
  title: string,
  firstStep: string | undefined,
  cat: Category | undefined,
): string {
  if (cat === "faith") return faithActionPhoto(title) ?? faith;
  const text = `${title ?? ""} ${firstStep ?? ""}`.toLowerCase();
  for (const r of rules) {
    if (r.words.some((w) => text.includes(w))) return r.photo;
  }
  return (cat && categoryImages[cat]) || categoryImages.outside;
}
