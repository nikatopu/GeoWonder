import prisma from "@/lib/prisma";
import { OG_CONTENT_TYPE, OG_SIZE, ogSafePhoto, renderOgCard } from "@/lib/og";
import { firstImageInHtml } from "@/lib/articles";

export const alt = "A Georgia travel guide from GeoWonder";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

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
