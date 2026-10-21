/**
 * Faith & Quiet deck merge: built-in cards first, AI cards appended after.
 * Pure: no storage, no network. AI cards never replace or reorder built-in ones.
 * No tradition/keyword filtering here — scripture is protected server-side.
 */

type DeckCard = {
  id: string;
  title: string;
  quote?: string | null;
  quoteSource?: string | null;
};

const norm = (v: string | null | undefined) =>
  (v ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Returns only the AI cards to append (marked ai: true), filtered once. */
export function mergeFaithDeck<B extends DeckCard, A extends DeckCard>(
  builtIn: readonly B[],
  ai: readonly A[],
  opts: { rejected: readonly string[] },
): (A & { ai: true })[] {
  const rejected = new Set(opts.rejected.map(norm));
  const titles = new Set(builtIn.map((c) => norm(c.title)));
  const sources = new Set(
    builtIn.map((c) => (c.quote ? norm(c.quoteSource) : "")).filter(Boolean),
  );
  const ids = new Set(builtIn.map((c) => c.id));
  const out: (A & { ai: true })[] = [];
  for (const a of ai) {
    const t = norm(a.title);
    if (!t || rejected.has(t) || titles.has(t) || ids.has(a.id)) continue;
    const s = a.quote ? norm(a.quoteSource) : "";
    if (s && sources.has(s)) continue;
    titles.add(t);
    ids.add(a.id);
    if (s) sources.add(s);
    out.push({ ...a, ai: true });
  }
  return out;
}
