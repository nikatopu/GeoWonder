import slugify from "slugify";

/** Pure tour helpers. Safe to import from client components — no Prisma here. */

export function toTourSlug(title: string): string {
  return slugify(title, { lower: true, strict: true });
}

/**
 * URL for a tour. Falls back to the id for any tour whose slug has not been
 * backfilled yet, so no link is ever dead — the detail page accepts both.
 */
export function tourHref(tour: { slug: string | null; id: string }): string {
  return `/tours/${tour.slug ?? tour.id}`;
}
