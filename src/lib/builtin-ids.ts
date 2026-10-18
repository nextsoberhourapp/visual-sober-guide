import { suggestions } from "@/lib/activity-images";

/** Built-in Animals card IDs (src/routes/animals.tsx homeIdeas / outIdeas). */
export const ANIMAL_BUILTIN_IDS = [
  "brush-pet",
  "teach-trick",
  "pet-photos",
  "draw-pet",
  "animal-videos",
  "dog-park",
  "cat-cafe",
  "shelter-visit",
  "pet-store",
  "trail-walk",
] as const;

/** Built-in Game Plan play IDs (src/routes/game-plan.tsx fallbackPlays). */
export const GAME_PLAN_BUILTIN_IDS = [
  "gp-order",
  "gp-props",
  "gp-lap",
  "gp-text",
  "gp-hot-takes",
] as const;

/** Every app-owned ID that can be saved in profile.liked / profile.rejected. */
export function builtinNshIds(): Set<string> {
  return new Set<string>([
    ...suggestions.map((s) => s.id),
    ...ANIMAL_BUILTIN_IDS,
    ...GAME_PLAN_BUILTIN_IDS,
  ]);
}
