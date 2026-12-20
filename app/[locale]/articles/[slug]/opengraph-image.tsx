import prisma from "@/lib/prisma";
import { OG_CONTENT_TYPE, OG_SIZE, ogSafePhoto, renderOgCard } from "@/lib/og";
import { firstImageInHtml } from "@/lib/articles";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";

export const alt = "A Georgia travel guide from GeoWonder";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// A card is a costly render (satori + sharp) and every link preview fetches
// it, so each one is drawn at build time and served from the cache like the
// pages. Admin saves refresh them with the rest of the site (lib/revalidate.ts).
export const revalidate = 86400;

/** One card per published version of the page: English, plus each translation. */
export async function generateStaticParams() {
  const articles = await prisma.article.findMany({
    select: { slug: true, translations: { select: { locale: true } } },
  });
  return articles.flatMap((article) =>
    [DEFAULT_LOCALE, ...article.translations.map((t) => t.locale)]
      .filter(isLocale)
      .map((locale) => ({ locale, slug: article.slug }))
  );
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: { slug },
    select: { title: true, content: true, featureImageUrl: true },
  });

  return renderOgCard({
    eyebrow: "GeoWonder Journal",
    title: article?.title ?? "Georgia travel guides",
    imageUrl: ogSafePhoto(
      article?.featureImageUrl ?? firstImageInHtml(article?.content ?? "")?.src
    ),
  });
}
