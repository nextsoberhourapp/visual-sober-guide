import steps from "@/assets/steps.jpg";
import walk from "@/assets/walk.jpg";
import outside from "@/assets/outside.jpg";
import breathe from "@/assets/breathe.jpg";
import stretch from "@/assets/stretch.jpg";
import gym from "@/assets/gym.jpg";
import drive from "@/assets/drive.jpg";
import ride from "@/assets/ride.jpg";
import leave from "@/assets/leave.jpg";
import coffee from "@/assets/coffee.jpg";
import support from "@/assets/support.jpg";
import bowling from "@/assets/bowling.jpg";
import faith from "@/assets/faith.jpg";
import animals from "@/assets/animals.jpg";
import dogpark from "@/assets/dogpark.jpg";
import art from "@/assets/art.jpg";
import golf from "@/assets/golf.jpg";
import miniGolfImg from "@/assets/activities/mini-golf.jpg.asset.json";
import { CALM_CARD } from "./calm-card";
import sparklingCitrus from "@/assets/drinks/sparkling-citrus.jpg";
import lemonadeImg from "@/assets/drinks/lemonade.jpg";
import icedTea from "@/assets/drinks/iced-tea.jpg";
import type { Category } from "./profile";

/**
 * Keyword groups, most specific first. First match wins.
 * Matching is whole-word / whole-phrase on normalized text (see normalize),
 * so every plural or -ing form is listed explicitly.
 */
const rules: { photo: string; words: string[] }[] = [
  // Mini golf has its own approved photo; stays before the golf rule (golf.jpg shows range balls).
  { photo: miniGolfImg.url, words: ["mini golf", "minigolf", "putt putt"] },
  { photo: golf, words: ["golf", "driving range", "driving ranges", "the range", "putting green", "tee time"] },
  { photo: outside, words: ["kayak", "kayaking", "canoe", "canoeing", "paddleboard", "paddleboarding", "horseback", "zip line", "zip lines", "zip lining", "zipline", "skiing", "ski trip", "ski slope", "snowboard", "snowboarding"] },
  { photo: gym, words: ["batting cage", "batting cages", "rock climbing", "climbing wall"] },
  { photo: dogpark, words: ["dog park", "walk the dog", "leash"] },
  { photo: animals, words: ["dog", "dogs", "cat", "cats", "pet", "pets", "petting", "petting zoo", "puppy", "puppies", "kitten", "kittens", "shelter", "animal", "animals"] },
  { photo: ride, words: ["rideshare", "call a ride", "catch a ride", "ride home", "uber", "lyft", "taxi", "get home safe"] },
  { photo: leave, words: ["leave", "leaving", "exit", "head out", "step away", "excuse"] },
  { photo: drive, words: ["drive", "drives", "driving", "car", "cars", "windows down", "road", "roads"] },
  { photo: outside, words: ["plant care", "water the plants", "water your plants", "repot", "repotting", "tend your plants", "garden", "gardening"] },
  { photo: icedTea, words: ["iced tea"] },
  { photo: lemonadeImg, words: ["lemonade"] },
  { photo: sparklingCitrus, words: ["soda", "sodas", "sparkling", "fizz", "fizzy", "seltzer"] },
  { photo: coffee, words: ["coffee", "espresso", "latte", "tea"] },
  { photo: steps, words: ["step", "steps", "stepping", "sidewalk", "block", "stroll", "strolling", "pace"] },
  { photo: walk, words: ["walk", "walks", "walked", "walking", "hike", "hikes", "hiking"] },
  { photo: outside, words: ["outside", "outdoor", "outdoors", "fresh air", "porch", "park", "parks", "sun", "sunset", "sunrise", "sunlight", "sunshine", "sunny", "trail", "trails", "sky"] },
  { photo: gym, words: ["gym", "lift", "lifting", "weights", "run", "runs", "running", "push up", "push ups", "pushup", "pushups", "workout", "workouts", "sweat", "burn", "burning"] },
  { photo: stretch, words: ["stretch", "stretches", "stretching", "stretched", "yoga", "floor", "shoulders", "mobility"] },
  { photo: breathe, words: ["breath", "breaths", "breathe", "breathing", "inhale", "pause", "paused", "pausing", "calm", "wave", "sit still", "quiet", "rest", "resting", "close your eyes", "meditate", "meditation", "meditating"] },
  { photo: faith, words: ["pray", "prays", "praying", "prayer", "prayers", "scripture", "verse", "verses", "church", "god", "gratitude", "thank", "thanks", "thankful"] },
  { photo: support, words: ["call", "calls", "calling", "text", "texts", "texting", "friend", "friends", "someone", "buddy", "sponsor", "family", "families", "meeting", "meetings"] },
  { photo: bowling, words: ["bowling", "group", "groups", "people", "meet up", "hang out", "party"] },
  { photo: art, words: ["paint", "painting", "repaint", "repainting", "sketch", "sketching", "draw", "drawing", "write", "writing", "journal", "music", "playlist", "guitar", "photo", "photos", "build", "building", "craft", "crafts", "crafting"] },
];

/** Lowercase, strip accents, turn punctuation into spaces, pad with spaces. */
export function normalize(s: string): string {
  const t = (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return ` ${t} `;
}

/** Whole-word / whole-phrase test on already-normalized text. */
function hasWord(normText: string, word: string): boolean {
  return normText.includes(normalize(word));
}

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
  const text = normalize(`${title ?? ""} ${firstStep ?? ""}`);
  for (const r of rules) {
    if (r.words.some((w) => hasWord(text, w))) return r.photo;
  }
  // No real keyword match: calm teal card, never an unrelated category photo.
  return CALM_CARD;
}
