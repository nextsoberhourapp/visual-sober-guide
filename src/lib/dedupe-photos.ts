import { CALM_CARD, isCalmCard } from "./calm-card";

/** No photo may appear twice on one screen: later repeats become the calm teal card. */
export function dedupePhotos<T extends { image: string }>(items: T[], alreadyShown: string[] = []): T[] {
  const used = new Set(alreadyShown.filter((x) => !isCalmCard(x)));
  return items.map((it) => {
    if (isCalmCard(it.image)) return it;
    if (used.has(it.image)) return { ...it, image: CALM_CARD };
    used.add(it.image);
    return it;
  });
}
