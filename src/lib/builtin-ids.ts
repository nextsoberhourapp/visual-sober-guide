import { suggestions } from "@/lib/activity-images";
import { AN_LIBRARY_IDEAS } from "@/lib/library/animals";
import { GP_LIBRARY_PLAYS } from "@/lib/library/game-plan";
import { DC_IDEAS } from "@/lib/library/confidence";
import { RETIRED_IDS } from "@/lib/library/retired";

/** Original inline Animals card IDs (src/routes/animals.tsx homeIdeas / outIdeas). */
const ANIMAL_INLINE_IDS = [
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

/** Every shown built-in Animals ID. */
export const ANIMAL_BUILTIN_IDS: readonly string[] = [
  ...ANIMAL_INLINE_IDS,
  ...AN_LIBRARY_IDEAS.map((a) => a.id),
];

/** Every shown built-in Game Plan play ID (src/routes/game-plan.tsx fallbackPlays + library). */
export const GAME_PLAN_BUILTIN_IDS: readonly string[] = [
  "gp-order",
  "gp-lap",
  "gp-text",
  "gp-hot-takes",
  ...GP_LIBRARY_PLAYS.map((p) => p.id),
];

/** Built-in Dating & Confidence deck IDs. */
export const CONFIDENCE_BUILTIN_IDS: readonly string[] = DC_IDEAS.map((d) => d.id);

/** Every app-owned ID that can be saved in profile.liked / profile.rejected (retired kept). */
export function builtinNshIds(): Set<string> {
  return new Set<string>([
    ...suggestions.map((s) => s.id),
    ...ANIMAL_BUILTIN_IDS,
    ...GAME_PLAN_BUILTIN_IDS,
    ...CONFIDENCE_BUILTIN_IDS,
    ...RETIRED_IDS,
  ]);
}
