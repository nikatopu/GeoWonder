import type { Metadata } from "next";
import { ArticlesListing, articlesMetadata } from "./listing";

/**
 * Page 1 of the journal. Pages 2+ (/articles?page=N) are prerendered by
 * ./pages/[page]/page.tsx; middleware.ts serves them under that URL. Reading
 * searchParams here instead would render this page on every request.
 */
export const revalidate = 86400;

type ArticlesPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: ArticlesPageProps): Promise<Metadata> {
  const { locale } = await params;
  return articlesMetadata(locale, 1);
}

export default async function ArticlesPage({ params }: ArticlesPageProps) {
  const { locale } = await params;
  return <ArticlesListing locale={locale} page={1} />;
}
