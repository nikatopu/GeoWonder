import prisma from "@/lib/prisma";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import createDOMPurify from "dompurify";
import { JSDOM } from "jsdom";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import Button from "@/components/atoms/Button";
import styles from "./Article.module.scss";

// This setup is for the sanitizer
const window = new JSDOM("").window;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DOMPurify = createDOMPurify(window as any);

export async function generateStaticParams() {
  const articles: { slug: string }[] = await prisma.article.findMany({
    select: { slug: true },
  });

  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: { slug },
  });

  if (!article) return { title: "Not Found" };

  const description = article.content
    .replace(/<[^>]*>?/gm, "")
    .substring(0, 160)
    .trim();

  return {
    title: article.title,
    description: description + "...",
    alternates: {
      canonical: `https://www.geowonder.tours/articles/${slug}`,
    },
    openGraph: {
      type: "article",
      publishedTime: article.createdAt.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      authors: ["GeoWonder"],
      siteName: "GeoWonder",
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article = await prisma.article.findUnique({
    where: { slug },
  });

  if (!article) notFound();

  const sanitizedContent = DOMPurify.sanitize(article.content);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.createdAt.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: { "@type": "Organization", name: "GeoWonder" },
    publisher: {
      "@type": "Organization",
      name: "GeoWonder",
      logo: {
        "@type": "ImageObject",
        url: "https://www.geowonder.tours/geowonder-round.png",
      },
    },
    url: `https://www.geowonder.tours/articles/${slug}`,
  };

  return (
    <div className={styles.articleContainer}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <Breadcrumb
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/articles" },
          { name: article.title },
        ]}
      />
      <a href="/articles" className={styles.backLink}>
        Back to Journal
      </a>
      <header className={styles.articleHeader}>
        <span className={styles.eyebrow}>GeoWonder Journal</span>
        <Title level={1} className={styles.title}>
          {article.title}
        </Title>
        <div className={styles.accentLine} />
        <Paragraph className={styles.meta}>
          Published on{" "}
          {new Date(article.createdAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </Paragraph>
      </header>

      <div
        className={styles.articleContent}
        dangerouslySetInnerHTML={{ __html: sanitizedContent }}
      />

      {article.ctaEnabled && (
        <div className={styles.ctaBlock}>
          <div className={styles.ctaAccentLine} />
          <h2 className={styles.ctaHeadline}>
            {article.ctaText?.trim()
              ? article.ctaText
              : "Planning a trip to Georgia?"}
          </h2>
          <p className={styles.ctaSubtitle}>
            Let us create the perfect journey for you — from mountain treks to
            coastal escapes, every detail handled.
          </p>
          <Button as="a" href="/contact" variant="secondary">
            Contact Us
          </Button>
        </div>
      )}
    </div>
  );
}
