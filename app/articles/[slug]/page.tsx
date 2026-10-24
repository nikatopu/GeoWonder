import prisma from "@/lib/prisma";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import createDOMPurify from "dompurify";
import { JSDOM } from "jsdom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import Button from "@/components/atoms/Button";
import TourCard from "@/components/organisms/TourCard";
import { getSettings, whatsappLink } from "@/lib/settings";
import {
  articleDescription,
  firstImageInHtml,
  prepareArticleHtml,
} from "@/lib/articles";
import { toursForArticle } from "@/lib/related";
import { BASE_URL, ORGANIZATION_ID, absoluteUrl, buildMetadata } from "@/lib/seo";
import styles from "./Article.module.scss";

// Without this an edited article would stay stale until the next deploy.
export const revalidate = 300;

// This setup is for the sanitizer
const window = new JSDOM("").window;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DOMPurify = createDOMPurify(window as any);

/** Current slug, or a previous one (which 301s to the current). */
async function findArticle(slug: string) {
  return prisma.article.findFirst({
    where: { OR: [{ slug }, { previousSlugs: { has: slug } }] },
  });
}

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
  const article = await findArticle(slug);

  if (!article) return { title: "Not Found", robots: { index: false } };

  return buildMetadata({
    title: article.metaTitle?.trim() || article.title,
    description: articleDescription(article),
    path: `/articles/${article.slug}`,
    type: "article",
    publishedTime: article.createdAt.toISOString(),
    modifiedTime: article.updatedAt.toISOString(),
    imageFromRouteFile: true, // the photo card in ./opengraph-image.tsx
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article = await findArticle(slug);

  if (!article) notFound();
  if (article.slug !== slug) permanentRedirect(`/articles/${article.slug}`);

  const [settings, tours] = await Promise.all([
    getSettings(),
    toursForArticle(article),
  ]);

  const sanitizedContent = prepareArticleHtml(DOMPurify.sanitize(article.content));
  const url = `${BASE_URL}/articles/${article.slug}`;
  const image =
    article.featureImageUrl ?? firstImageInHtml(article.content)?.src ?? null;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: articleDescription(article),
    ...(image ? { image: absoluteUrl(image) } : {}),
    datePublished: article.createdAt.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    inLanguage: "en",
    mainEntityOfPage: url,
    url,
    author: { "@id": ORGANIZATION_ID, "@type": "Organization", name: "GeoWonder" },
    publisher: {
      "@id": ORGANIZATION_ID,
      "@type": "Organization",
      name: "GeoWonder",
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/icon.png`,
      },
    },
  };

  const ctaHeadline = article.ctaText?.trim()
    ? article.ctaText
    : "Planning a trip to Georgia?";

  return (
    <div className={styles.articleContainer}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <Breadcrumb
        items={[
          { name: "Home", url: "/" },
          { name: "Journal", url: "/articles" },
          { name: article.title, url: `/articles/${article.slug}` },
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
          <time dateTime={article.createdAt.toISOString()}>
            {new Date(article.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
          {article.updatedAt.getTime() - article.createdAt.getTime() >
            24 * 60 * 60 * 1000 && (
            <>
              {" · Updated "}
              <time dateTime={article.updatedAt.toISOString()}>
                {new Date(article.updatedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            </>
          )}
        </Paragraph>
      </header>

      <div
        className={styles.articleContent}
        dangerouslySetInnerHTML={{ __html: sanitizedContent }}
      />

      {tours.length > 0 && (
        <section className={styles.relatedTours}>
          <Title level={2} className={styles.relatedTitle}>
            Tours mentioned in this guide
          </Title>
          <div className={styles.relatedGrid}>
            {tours.map((tour, index) => (
              <TourCard key={tour.id} tour={tour} delay={index * 0.1} />
            ))}
          </div>
        </section>
      )}

      {article.ctaEnabled && (
        <div className={styles.ctaBlock}>
          <div className={styles.ctaAccentLine} />
          <h2 className={styles.ctaHeadline}>{ctaHeadline}</h2>
          <p className={styles.ctaSubtitle}>
            Tell us your dates and who is travelling — we will shape a private
            route around you, with a guide in English, Russian or Georgian.
          </p>
          <div className={styles.ctaActions}>
            <a
              href={whatsappLink(
                settings.contactPhone,
                `Hello! I read your guide "${article.title}" and I'd like to plan a trip.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaWhatsapp}
              data-track="article_cta"
            >
              <FontAwesomeIcon icon={faWhatsapp} />
              Message Us on WhatsApp
            </a>
            <Button as="a" href="/contact" variant="secondary">
              Contact Form
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
