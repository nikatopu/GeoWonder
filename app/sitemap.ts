import { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';
import { tourHref } from '@/lib/tours';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.geowonder.tours';

  const articles = await prisma.article.findMany({
    select: { slug: true, updatedAt: true },
  });

  const tours = await prisma.tour.findMany({
    select: { id: true, slug: true, updatedAt: true },
    orderBy: { position: 'asc' },
  });

  const tourEntries = tours.map((tour) => ({
    url: `${baseUrl}${tourHref(tour)}`,
    lastModified: new Date(tour.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const articleEntries = articles.map((article) => ({
    url: `${baseUrl}/articles/${article.slug}`,
    lastModified: new Date(article.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 1.0 },
    { url: `${baseUrl}/tours`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${baseUrl}/articles`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
    { url: `${baseUrl}/gallery`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.9 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.2 },
    ...tourEntries,
    ...articleEntries,
  ];
}
