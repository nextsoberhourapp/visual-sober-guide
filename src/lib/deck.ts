/**
 * Shared deck helpers so every suggestion screen offers the same three moves:
 * TRY THIS, SOMETHING DIFFERENT, SURPRISE ME.
 */

export type DeckCard = {
  id: string;
  title: string;
  image: string;
  cat?: string | undefined;
  planAhead?: boolean | undefined;
};

/** Lanes that feel like a real outing rather than another quiet indoor idea. */
const boldLanes = new Set(["social", "move", "outside", "creative", "gameday"]);

/** Next card from a different lane than the one showing. -1 when the deck is used up. */
export function nextDifferentIndex(cards: DeckCard[], i: number) {
  if (!cards.length) return -1;
  const cat = cards[i % cards.length]?.cat;
  let next = i + 1;
  if (cat) {
    while (next < cards.length && cards[next]?.cat === cat) next += 1;
  }
  return next < cards.length ? next : -1;
}

/**
 * The most unexpected card that still fits: a lane they have not seen this
 * session, favouring the bigger, more exciting outings.
 */
export function surpriseIndex(
  cards: DeckCard[],
  i: number,
  seen: Set<string>,
) {
  if (!cards.length) return -1;
  const current = cards[i % cards.length];
  const seenCats = new Set(
    cards.filter((c) => seen.has(c.id)).map((c) => c.cat ?? ""),
  );

  let best = -1;
  let bestScore = -1;
  cards.forEach((c, n) => {
    if (n === i % cards.length || seen.has(c.id)) return;
    let score = 0;
    if (c.cat && c.cat !== current?.cat) score += 2;
    if (c.cat && !seenCats.has(c.cat)) score += 2;
    if (c.planAhead) score += 2;
    if (c.cat && boldLanes.has(c.cat)) score += 1;
    // Small jitter so repeated taps don't always land on the same card.
    score += Math.random();
    if (score > bestScore) {
      bestScore = score;
      best = n;
    }
  });
  return best;
}

/** Two upcoming alternates from other lanes, so three real options are on screen. */
export function alternates(cards: DeckCard[], i: number, count = 2) {
  if (cards.length < 2) return [] as { card: DeckCard; index: number }[];
  const current = cards[i % cards.length];
  const out: { card: DeckCard; index: number }[] = [];
  const usedCats = new Set([current?.cat ?? ""]);
  for (let step = 1; step < cards.length && out.length < count; step += 1) {
    const n = (i + step) % cards.length;
    const c = cards[n]!;
    if (c.id === current?.id) continue;
    if (c.cat && usedCats.has(c.cat)) continue;
    usedCats.add(c.cat ?? `${n}`);
    out.push({ card: c, index: n });
  }
  for (let step = 1; step < cards.length && out.length < count; step += 1) {
    const n = (i + step) % cards.length;
    const c = cards[n]!;
    if (c.id === current?.id || out.some((o) => o.index === n)) continue;
    out.push({ card: c, index: n });
  }
  return out;
}
