import type { Category, Suggestion } from "@/lib/profile";

export type Where = "home" | "out";
export type Flags = { activeOnly?: true; dest?: true };

/** Release the library pass shipped in. Never changes for an existing ID. */
export const LIBRARY_SINCE = "2026-10";

/** One built-in idea from a compact row. Caption is derived from minutes + first step. */
export function idea(
  cat: Category,
  id: string,
  title: string,
  firstStep: string,
  minutes: number,
  energy: Suggestion["energy"],
  where: Where,
  who: "solo" | "people",
  cost: Suggestion["cost"],
  image: string,
  flags: Flags = {},
): Suggestion {
  return {
    id,
    title,
    caption: `${minutes} min · ${firstStep.charAt(0).toLowerCase()}${firstStep.slice(1)}`,
    firstStep,
    image,
    cat,
    minutes,
    energy,
    social: who === "solo" ? "alone" : "people",
    cost,
    mobility: flags.activeOnly || energy === "high" ? "active" : "easy",
    where,
    status: "active",
    since: LIBRARY_SINCE,
    ...(flags.activeOnly ? { activeOnly: true } : {}),
    ...(flags.dest ? { needsDestination: true } : {}),
  };
}
