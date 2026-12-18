import prisma from "@/lib/prisma";
import { OG_CONTENT_TYPE, OG_SIZE, ogSafePhoto, renderOgCard } from "@/lib/og";

export const alt = "A private tour in Georgia with GeoWonder";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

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
