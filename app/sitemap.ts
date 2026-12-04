import { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';
import { tourHref } from '@/lib/tours';
import { BASE_URL, languageAlternates } from '@/lib/seo';
import { itineraryPages, landingPages, russianPages } from '@/content/landing';

// Rebuilt hourly (and on demand after admin edits), so new tours and articles
// reach Google without waiting for a deploy.
export const revalidate = 3600;

const latest = (dates: Date[]) =>
  dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : new Date();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, tours, newestImage] = await Promise.all([
    prisma.article.findMany({
      select: { slug: true, updatedAt: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.tour.findMany({
      select: {
        id: true,
        slug: true,
        updatedAt: true,
        featureImageUrl: true,
        galleryImages: { select: { url: true } },
      },
      orderBy: { position: 'asc' },
    }),
    prisma.galleryImage.findFirst({
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const toursUpdated = latest(tours.map((t) => t.updatedAt));
  const articlesUpdated = latest(articles.map((a) => a.updatedAt));

  const tourEntries = tours.map((tour) => ({
    url: `${BASE_URL}${tourHref(tour)}`,
    lastModified: tour.updatedAt,
    images: [tour.featureImageUrl, ...tour.galleryImages.map((i) => i.url)],
  }));

  const articleEntries = articles.map((article) => ({
    url: `${BASE_URL}/articles/${article.slug}`,
    lastModified: article.updatedAt,
  }));

  // Pages in both languages list each other, mirroring their hreflang links.
  const withAlternates = (path: string) => {
    const languages = languageAlternates(path);
    return languages ? { alternates: { languages } } : {};
  };

  // Landing pages list tours, so they change when the tours do.
  const landingEntries = [...landingPages, ...itineraryPages, ...russianPages].map(
    (page) => ({
      url: `${BASE_URL}${page.path}`,
      lastModified: toursUpdated,
      ...withAlternates(page.path),
    })
  );

  return [
    {
      url: BASE_URL,
      lastModified: latest([toursUpdated, articlesUpdated]),
      ...withAlternates('/'),
    },
    { url: `${BASE_URL}/tours`, lastModified: toursUpdated },
    ...landingEntries,
    { url: `${BASE_URL}/articles`, lastModified: articlesUpdated },
    { url: `${BASE_URL}/gallery`, lastModified: newestImage?.createdAt ?? toursUpdated },
    { url: `${BASE_URL}/contact` },
    { url: `${BASE_URL}/privacy` },
    ...tourEntries,
    ...articleEntries,
  ];
}
