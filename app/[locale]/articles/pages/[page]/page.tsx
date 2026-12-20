import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlesListing, articlePageCount, articlesMetadata } from "../../listing";

/**
 * Pages 2+ of the journal. The public URL is /articles?page=N (in each
 * language); middleware.ts serves it from here, the internal address
 * /<locale>/articles/pages/N, so these pages are prerendered too. Asked for
 * directly, that internal address is a 404 (middleware.ts sends it to /0).
 */
export const revalidate = 86400;

// A page added by a new article renders on first request instead of 404ing
// until the next deploy.
export const dynamicParams = true;

type PageProps = { params: Promise<{ locale: string; page: string }> };

export async function generateStaticParams() {
  const total = await articlePageCount();
  return Array.from({ length: Math.max(0, total - 1) }, (_, i) => ({ page: String(i + 2) }));
}

/** "2", "3", … only: page 1 lives at /articles, and anything else is not a page. */
function pageNumber(value: string): number {
  const page = Number(value);
  if (!Number.isInteger(page) || page < 2 || String(page) !== value) notFound();
  return page;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, page } = await params;
  return articlesMetadata(locale, pageNumber(page));
}

export default async function ArticlesListingPage({ params }: PageProps) {
  const { locale, page } = await params;
  return <ArticlesListing locale={locale} page={pageNumber(page)} />;
}
