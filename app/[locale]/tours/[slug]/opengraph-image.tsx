import prisma from "@/lib/prisma";
import { OG_CONTENT_TYPE, OG_SIZE, ogSafePhoto, renderOgCard } from "@/lib/og";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";

export const alt = "A private tour in Georgia with GeoWonder";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// A card is a costly render (satori + sharp) and every link preview fetches
// it, so each one is drawn at build time and served from the cache like the
// pages. Admin saves refresh them with the rest of the site (lib/revalidate.ts).
export const revalidate = 86400;

/** One card per published version of the page: English, plus each translation. */
export async function generateStaticParams() {
  const tours = await prisma.tour.findMany({
    where: { slug: { not: null } },
    select: { slug: true, translations: { select: { locale: true } } },
  });
  return tours.flatMap((tour) =>
    [DEFAULT_LOCALE, ...tour.translations.map((t) => t.locale)]
      .filter(isLocale)
      .map((locale) => ({ locale, slug: tour.slug as string }))
  );
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tour = await prisma.tour.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    select: { title: true, featureImageUrl: true },
  });

  return renderOgCard({
    eyebrow: "Private tour · Georgia",
    title: tour?.title ?? "Private tours in Georgia",
    imageUrl: ogSafePhoto(tour?.featureImageUrl),
  });
}
