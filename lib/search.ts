/** Pure search helpers. Safe to import from client components — no Prisma here. */

/** Strips HTML tags so rich-text content can be searched as plain text. */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>?/gm, " ");
}

/**
 * Filters `items` to those matching `query` in at least one field, and ranks
 * them by which field matched first — a title hit outranks a description
 * hit, which outranks a content hit. `fields` must be passed in that
 * priority order. Ties keep their original relative order.
 *
 * An empty (or whitespace-only) query returns `items` unchanged.
 */
export function searchAndRank<T>(
  items: T[],
  query: string,
  fields: Array<(item: T) => string | null | undefined>
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;

  return items
    .map((item, index) => {
      const rank = fields.findIndex((field) =>
        (field(item) ?? "").toLowerCase().includes(q)
      );
      return { item, rank, index };
    })
    .filter(({ rank }) => rank !== -1)
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ item }) => item);
}
