import slugify from "slugify";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n";

/** Pure tour helpers. Safe to import from client components — no Prisma here. */

export function toTourSlug(title: string): string {
  return slugify(title, { lower: true, strict: true });
}

/**
 * URL for a tour in a language. Falls back to the id for any tour whose slug
 * has not been backfilled yet, so no link is ever dead — the detail page
 * accepts both.
 */
export function tourHref(
  tour: { slug: string | null; id: string },
  locale: Locale = DEFAULT_LOCALE
): string {
  return localizePath(`/tours/${tour.slug ?? tour.id}`, locale);
}

/** What a tour card shows, already in the page's language where possible. */
export type TourCardData = {
  id: string;
  slug: string | null;
  title: string;
  shortDescription: string;
  featureImageUrl: string;
  href: string;
  /** No translation in the page's language: the card links to the English page. */
  inEnglish: boolean;
};
