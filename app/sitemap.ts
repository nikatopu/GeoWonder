import { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';
import { tourHref } from '@/lib/tours';
import { absoluteUrl, languageAlternates } from '@/lib/seo';
import { LANDING_PAGES } from '@/lib/landing';
import {
  DEFAULT_LOCALE,
  LOCALES,
  allLocalePaths,
  localizePath,
  type Locale,
} from '@/lib/i18n';

// Rebuilt on demand after admin edits (lib/revalidate.ts), so new tours and
// articles reach Google without waiting for a deploy; daily as a safety net.
export const revalidate = 86400;

const latest = (dates: Date[]) =>
  dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : new Date();

type Entry = MetadataRoute.Sitemap[number];

/**
 * One entry per language version, each listing all the versions — the same
 * hreflang set the page itself declares.
 */
function versions(
  paths: Partial<Record<Locale, string>>,
  extra: (locale: Locale) => Omit<Entry, 'url' | 'alternates'> = () => ({})
): Entry[] {
  const languages = languageAlternates(paths);
  return LOCALES.filter((locale) => paths[locale]).map((locale) => ({
    url: absoluteUrl(paths[locale] as string),
    ...extra(locale),
    ...(languages ? { alternates: { languages } } : {}),
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, tours, newestImage] = await Promise.all([
    prisma.article.findMany({
      select: {
        slug: true,
        updatedAt: true,
        translations: { select: { locale: true, updatedAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.tour.findMany({
      select: {
        id: true,
        slug: true,
        updatedAt: true,
        featureImageUrl: true,
        galleryImages: { select: { url: true } },
        translations: { select: { locale: true, updatedAt: true } },
      },
      orderBy: { position: 'asc' },
    }),
    prisma.galleryImage.findFirst({
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const toursUpdated = latest(
    tours.flatMap((t) => [t.updatedAt, ...t.translations.map((tr) => tr.updatedAt)])
  );
  const articlesUpdated = latest(
    articles.flatMap((a) => [a.updatedAt, ...a.translations.map((tr) => tr.updatedAt)])
  );

  // Pages that exist in every language.
  const staticPages: Entry[] = [
    ...versions(allLocalePaths('/'), () => ({
      lastModified: latest([toursUpdated, articlesUpdated]),
    })),
    ...versions(allLocalePaths('/tours'), () => ({ lastModified: toursUpdated })),
    // Landing pages list tours, so they change when the tours do.
    ...LANDING_PAGES.flatMap((page) =>
      versions(allLocalePaths(`/${page.slug}`), () => ({ lastModified: toursUpdated }))
    ),
    ...versions(allLocalePaths('/articles'), () => ({ lastModified: articlesUpdated })),
    ...versions(allLocalePaths('/gallery'), () => ({
      lastModified: newestImage?.createdAt ?? toursUpdated,
    })),
    ...versions(allLocalePaths('/contact')),
    ...versions(allLocalePaths('/privacy')),
  ];

  // Tours and articles: English, plus each language they have been translated into.
  const tourEntries = tours.flatMap((tour) => {
    const updated = new Map(tour.translations.map((t) => [t.locale, t.updatedAt]));
    const paths = Object.fromEntries(
      LOCALES.filter((l) => l === DEFAULT_LOCALE || updated.has(l)).map((l) => [l, tourHref(tour, l)])
    );
    return versions(paths, (locale) => ({
      lastModified: updated.get(locale) ?? tour.updatedAt,
      images: [tour.featureImageUrl, ...tour.galleryImages.map((i) => i.url)],
    }));
  });

  const articleEntries = articles.flatMap((article) => {
    const updated = new Map(article.translations.map((t) => [t.locale, t.updatedAt]));
    const paths = Object.fromEntries(
      LOCALES.filter((l) => l === DEFAULT_LOCALE || updated.has(l)).map((l) => [
        l,
        localizePath(`/articles/${article.slug}`, l),
      ])
    );
    return versions(paths, (locale) => ({
      lastModified: updated.get(locale) ?? article.updatedAt,
    }));
  });

  return [...staticPages, ...tourEntries, ...articleEntries];
}
