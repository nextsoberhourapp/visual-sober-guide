/** Built-in Pick ideas that mean driving to a view. */
export const SCENIC_BUILTIN_IDS = ["sunset-drive", "sunrise-drive"] as const;

/** The only Google Maps queries used in scenic mode. Never built from card text. */
export const SCENIC_QUERIES = [
  "scenic overlook",
  "waterfront park",
  "park with a view",
  "nature preserve",
] as const;

const VIEW_WORDS = new Set(["view", "views", "scenic", "sunrise", "sunset"]);

function words(s: string): string[] {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** True only for built-in scenic drives or titles with the whole word "drive" plus a view word. */
export function isScenicDrive(card: { id: string; title: string }): boolean {
  if ((SCENIC_BUILTIN_IDS as readonly string[]).includes(card.id)) return true;
  const w = words(card.title);
  return w.includes("drive") && w.some((x) => VIEW_WORDS.has(x));
}
