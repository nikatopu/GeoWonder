import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import ArticlesView, { type SearchableArticle } from "./ArticlesView";
import {
  ARTICLES_PAGE_SIZE,
  articleExcerpt,
  firstImageInHtml,
  isOwnImage,
} from "@/lib/articles";
import { buildMetadata, htmlToText } from "@/lib/seo";
import styles from "./Articles.module.scss";

type ArticlesPageProps = {
  searchParams: Promise<{ page?: string }>;
};

function parsePage(value: string | undefined): number {
  const page = Number.parseInt(value ?? "1", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

async function articlePageCount(): Promise<number> {
  const count = await prisma.article.count();
  return Math.max(1, Math.ceil(count / ARTICLES_PAGE_SIZE));
}

export async function generateMetadata({
  searchParams,
}: ArticlesPageProps): Promise<Metadata> {
  const page = parsePage((await searchParams).page);
  // Checked here as well as in the page: metadata renders first, and a 404
  // raised only in the page body can arrive after a 200 has been sent.
  if (page > 1 && page > (await articlePageCount())) notFound();
  const suffix = page > 1 ? ` (Page ${page})` : "";

  // Each page is its own canonical, so pages 2+ are indexed rather than folded into page 1.
  return buildMetadata({
    title: `Georgia Travel Guides & Tips${suffix}`,
    description:
      "Local guides to travelling in Georgia: when to go, what to eat, Georgian wine, Tbilisi, Kazbegi, Kakheti and more — written by the GeoWonder team.",
    path: page > 1 ? `/articles?page=${page}` : "/articles",
  });
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const page = parsePage((await searchParams).page);
  const rows = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
  });

  const totalPages = Math.max(1, Math.ceil(rows.length / ARTICLES_PAGE_SIZE));
  if (page > totalPages) notFound();

  const articles: SearchableArticle[] = rows.map((article) => {
    const image = article.featureImageUrl
      ? { src: article.featureImageUrl, alt: article.featureImageAlt ?? "" }
      : firstImageInHtml(article.content);

    return {
      id: article.id,
      slug: article.slug,
      title: article.title,
      createdAt: article.createdAt.toISOString(),
      excerpt: articleExcerpt(article),
      image: image && isOwnImage(image.src) ? image : null,
      // Capped: search covers the opening of each guide without shipping
      // every full article to the browser.
      searchText: htmlToText(article.content).slice(0, 4000),
    };
  });

  return (
    <div className={styles.pageContainer}>
      <Breadcrumb items={[{ name: "Home", url: "/" }, { name: "Journal", url: "/articles" }]} />
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>GeoWonder Journal</span>
        <Title level={1} className={styles.title}>
          Georgia Travel Guides
        </Title>
        <Paragraph className={styles.intro}>
          Tips, stories, and guides to help you plan your Georgian adventure,
          written by our local experts.
        </Paragraph>
        <div className={styles.accentLine} />
      </div>

      <ArticlesView articles={articles} initialPage={page} />
    </div>
  );
}
