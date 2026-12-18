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
import { DEFAULT_LOCALE, fmt, isLocale, localizePath, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";
import styles from "./Articles.module.scss";

type ArticlesPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
};

function parsePage(value: string | undefined): number {
  const page = Number.parseInt(value ?? "1", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

async function articlePageCount(): Promise<number> {
  // Every article is listed in every language, so the count is the same everywhere.
  const count = await prisma.article.count();
  return Math.max(1, Math.ceil(count / ARTICLES_PAGE_SIZE));
}

export async function generateMetadata({
  params,
  searchParams,
}: ArticlesPageProps): Promise<Metadata> {
  const [{ locale }, { page: pageParam }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) return {};
  const page = parsePage(pageParam);
  // Checked here as well as in the page: metadata renders first, and a 404
  // raised only in the page body can arrive after a 200 has been sent.
  if (page > 1 && page > (await articlePageCount())) notFound();
  const { pages, common } = getMessages(locale);

  // Each page is its own canonical, so pages 2+ are indexed rather than folded into page 1.
  return buildMetadata({
    title: page > 1 ? fmt(pages.articles.meta.titlePage, { page }) : pages.articles.meta.title,
    description: pages.articles.meta.description,
    path: page > 1 ? `/articles?page=${page}` : "/articles",
    locale,
    defaultImageAlt: common.meta.ogImageAlt,
  });
}

/**
 * The journal in one language. Articles translated into it come first; the
 * rest follow in English, badged, and link to the English article — so a
 * language with few translations still shows every guide we have written.
 */
export default async function ArticlesPage({ params, searchParams }: ArticlesPageProps) {
  const [{ locale: param }, { page: pageParam }] = await Promise.all([params, searchParams]);
  if (!isLocale(param)) notFound();
  const locale: Locale = param;
  const page = parsePage(pageParam);
  const { pages, common } = getMessages(locale);

  const rows = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
    include: { translations: { where: { locale } } },
  });

  const totalPages = Math.max(1, Math.ceil(rows.length / ARTICLES_PAGE_SIZE));
  if (page > totalPages) notFound();

  const articles: SearchableArticle[] = rows
    .map((article) => {
      const translation = locale === DEFAULT_LOCALE ? undefined : article.translations[0];
      const content = translation?.content ?? article.content;
      const image = article.featureImageUrl
        ? {
            src: article.featureImageUrl,
            alt: translation?.featureImageAlt ?? article.featureImageAlt ?? "",
          }
        : firstImageInHtml(content);

      return {
        id: article.id,
        slug: article.slug,
        href: localizePath(`/articles/${article.slug}`, translation ? locale : DEFAULT_LOCALE),
        title: translation?.title ?? article.title,
        createdAt: (translation?.createdAt ?? article.createdAt).toISOString(),
        excerpt: articleExcerpt({
          title: translation?.title ?? article.title,
          content,
          metaDescription: translation ? translation.metaDescription : article.metaDescription,
        }),
        image: image && isOwnImage(image.src) ? image : null,
        inEnglish: locale !== DEFAULT_LOCALE && !translation,
        // Capped: search covers the opening of each guide without shipping
        // every full article to the browser.
        searchText: htmlToText(content).slice(0, 4000),
      };
    })
    // Stable sort: translated first, each group still newest first.
    .sort((a, b) => Number(a.inEnglish) - Number(b.inEnglish));

  return (
    <div className={styles.pageContainer}>
      <Breadcrumb
        label={common.breadcrumb.label}
        items={[
          { name: common.breadcrumb.home, url: localizePath("/", locale) },
          { name: common.breadcrumb.journal, url: localizePath("/articles", locale) },
        ]}
      />
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>{pages.articles.eyebrow}</span>
        <Title level={1} className={styles.title}>
          {pages.articles.title}
        </Title>
        <Paragraph className={styles.intro}>{pages.articles.intro}</Paragraph>
        <div className={styles.accentLine} />
      </div>

      <ArticlesView articles={articles} initialPage={page} t={pages.articles} />
    </div>
  );
}
