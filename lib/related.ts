import prisma from "@/lib/prisma";
import type { Article, Tour } from "@prisma/client";

/**
 * Internal links between tours and articles, worked out from place names so
 * they appear without anyone curating them — and keep up as content grows.
 */

type TourCardData = Pick<
  Tour,
  "id" | "slug" | "title" | "shortDescription" | "featureImageUrl"
>;

const tourCardSelect = {
  id: true,
  slug: true,
  title: true,
  shortDescription: true,
  featureImageUrl: true,
  region: true,
  position: true,
} as const;

/** The place a tour is about: its `region`, else its title minus "1"/"2" suffixes. */
export function tourPlace(tour: Pick<Tour, "title" | "region">): string {
  if (tour.region?.trim()) return tour.region.trim();
  return tour.title
    .split(/[:&,(]/)[0]
    .replace(/\s+\d+\s*$/, "")
    .trim();
}

function mentions(text: string, place: string): boolean {
  if (place.length < 3) return false;
  const escaped = place.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}`, "i").test(text);
}

/** Tours by slug (current or previous), in the order given. Unknown slugs are skipped. */
export async function findToursBySlugs(slugs: string[]): Promise<TourCardData[]> {
  if (slugs.length === 0) return [];
  const tours = await prisma.tour.findMany({
    where: {
      OR: [{ slug: { in: slugs } }, { previousSlugs: { hasSome: slugs } }],
    },
    select: { ...tourCardSelect, previousSlugs: true },
  });

  return slugs
    .map((slug) =>
      tours.find((t) => t.slug === slug || t.previousSlugs.includes(slug))
    )
    .filter((t, i, all): t is (typeof tours)[number] => !!t && all.indexOf(t) === i);
}

/** Other tours in the same place first, then the tours listed next to it. */
export async function relatedTours(
  tour: Pick<Tour, "id" | "title" | "region" | "position">,
  limit = 3
): Promise<TourCardData[]> {
  const others = await prisma.tour.findMany({
    where: { id: { not: tour.id } },
    select: tourCardSelect,
    orderBy: { position: "asc" },
  });
  const place = tourPlace(tour);

  return [...others]
    .sort((a, b) => {
      const aSame = tourPlace(a) === place ? 0 : 1;
      const bSame = tourPlace(b) === place ? 0 : 1;
      if (aSame !== bSame) return aSame - bSame;
      return (
        Math.abs(a.position - tour.position) - Math.abs(b.position - tour.position)
      );
    })
    .slice(0, limit);
}

/** Articles about a tour's place — title matches before body matches. */
export async function articlesForTour(
  tour: Pick<Tour, "title" | "region">,
  limit = 3
): Promise<Pick<Article, "slug" | "title">[]> {
  const place = tourPlace(tour);
  const articles = await prisma.article.findMany({
    select: { slug: true, title: true, content: true },
    orderBy: { createdAt: "desc" },
  });

  const inTitle = articles.filter((a) => mentions(a.title, place));
  const inBody = articles.filter(
    (a) => !inTitle.includes(a) && mentions(a.content, place)
  );

  return [...inTitle, ...inBody]
    .slice(0, limit)
    .map(({ slug, title }) => ({ slug, title }));
}

/** Tours whose place an article talks about — title mentions first. */
export async function toursForArticle(
  article: Pick<Article, "title" | "content">,
  limit = 3
): Promise<TourCardData[]> {
  const tours = await prisma.tour.findMany({
    select: tourCardSelect,
    orderBy: { position: "asc" },
  });

  const inTitle = tours.filter((t) => mentions(article.title, tourPlace(t)));
  const inBody = tours.filter(
    (t) => !inTitle.includes(t) && mentions(article.content, tourPlace(t))
  );

  return [...inTitle, ...inBody].slice(0, limit);
}
