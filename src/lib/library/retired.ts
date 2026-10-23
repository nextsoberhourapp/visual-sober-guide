/**
 * Retired built-in IDs. Kept forever and never reused for a new idea.
 * Retired cards never show; saved likes/skips with these IDs stay harmless.
 */
export const RETIRED_IDS = ["gp-props", "an-bath-groom", "an-treat-bake"] as const;

export function isRetired(id: string): boolean {
  return (RETIRED_IDS as readonly string[]).includes(id);
}
