import prisma from "@/lib/prisma";
import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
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
  localizeHtmlLinks,
  prepareArticleHtml,
} from "@/lib/articles";
import { toursForArticle } from "@/lib/related";
import { BASE_URL, ORGANIZATION_ID, absoluteUrl, buildMetadata } from "@/lib/seo";
import {
  DEFAULT_LOCALE,
  LOCALES,
  TOUR_LOCALES,
  fmt,
  formatDate,
  isLocale,
  localizePath,
  type Locale,
} from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";
import { fmtRich } from "@/lib/i18n/rich";
import { PageAlternates } from "@/lib/i18n/client";
import styles from "./Article.module.scss";

// Admin saves refresh it at once (lib/revalidate.ts); this is the safety net
// for edits made outside the admin. See the layout.
export const revalidate = 86400;

// Slugs not prerendered still render: previous slugs 301 to the current one,
// and a language without a translation redirects to the English page.
export const dynamicParams = true;

// This setup is for the sanitizer
const window = new JSDOM("").window;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DOMPurify = createDOMPurify(window as any);

type PageProps = { params: Promise<{ locale: string; slug: string }> };

const articleHref = (slug: string, locale: Locale) => localizePath(`/articles/${slug}`, locale);

/**
 * Current slug, or a previous one (which 301s to the current), with the
 * page language's translation and the list of languages that exist.
 */
async function findArticle(slug: string, locale: Locale) {
  const article = await prisma.article.findFirst({
    where: { OR: [{ slug }, { previousSlugs: { has: slug } }] },
    include: { translations: { select: { locale: true } } },
  });
  if (!article) return null;
  const translation =
    locale === DEFAULT_LOCALE
      ? null
      : await prisma.articleTranslation.findUnique({
          where: { articleId_locale: { articleId: article.id, locale } },
        });
  return { article, translation };
}

type Found = NonNullable<Awaited<ReturnType<typeof findArticle>>>;

/** English plus every language the admin has translated the article into. */
function articleAlternates(article: Found["article"]): Partial<Record<Locale, string>> {
  const translated = new Set(article.translations.map((t) => t.locale));
  return Object.fromEntries(
    LOCALES.filter((l) => l === DEFAULT_LOCALE || translated.has(l)).map((l) => [
      l,
      articleHref(article.slug, l),
    ])
  );
}

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const articles = await prisma.article.findMany({
    select: { slug: true, translations: { select: { locale: true } } },
  });

  return articles
    .filter(
      (article) =>
        params.locale === DEFAULT_LOCALE ||
        article.translations.some((t) => t.locale === params.locale)
    )
    .map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const found = await findArticle(slug, locale);

  if (!found || (locale !== DEFAULT_LOCALE && !found.translation)) {
    return { title: getMessages(locale).common.notFound.metaTitle, robots: { index: false } };
  }
  const { article, translation } = found;
  const version = translation ?? article;

  return buildMetadata({
    title: version.metaTitle?.trim() || version.title,
    description: articleDescription(version),
    path: `/articles/${article.slug}`,
    locale,
    alternates: articleAlternates(article),
    type: "article",
    publishedTime: version.createdAt.toISOString(),
    modifiedTime: version.updatedAt.toISOString(),
    imageFromRouteFile: true, // the photo card in ./opengraph-image.tsx
  });
}

export default async function ArticlePage({ params }: PageProps) {
  const { locale: param, slug } = await params;
  if (!isLocale(param)) notFound();
  const locale: Locale = param;

  const found = await findArticle(slug, locale);
  if (!found) notFound();
  const { article, translation } = found;
  // Not translated into this language: the English article is the real one.
  // Temporary, because the admin can add a translation at any time.
  if (locale !== DEFAULT_LOCALE && !translation) redirect(articleHref(article.slug, DEFAULT_LOCALE));
  if (article.slug !== slug) permanentRedirect(articleHref(article.slug, locale));

  const version = translation ?? article;
  const { pages, common } = getMessages(locale);
  const t = pages.article;

  const [settings, tours] = await Promise.all([
    getSettings(),
    // Matched on the English text, which names places consistently.
    toursForArticle(article, locale),
  ]);

  const sanitizedContent = prepareArticleHtml(
    localizeHtmlLinks(DOMPurify.sanitize(version.content), locale)
  );
  const url = absoluteUrl(articleHref(article.slug, locale));
  const image =
    article.featureImageUrl ?? firstImageInHtml(version.content)?.src ?? null;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: version.title,
    description: articleDescription(version),
    ...(image ? { image: absoluteUrl(image) } : {}),
    datePublished: version.createdAt.toISOString(),
    dateModified: version.updatedAt.toISOString(),
    inLanguage: locale,
    // A translation names the English article it was made from.
    ...(translation
      ? { translationOfWork: { "@type": "BlogPosting", url: absoluteUrl(articleHref(article.slug, DEFAULT_LOCALE)) } }
      : {}),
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

  // An English headline written for the English article is not used on a
  // translation that has none of its own: the translated default reads better.
  const ctaHeadline = version.ctaText?.trim() || t.ctaDefault;
  // The team reads English, Russian and Georgian: other languages quote the English title.
  const teamTitle = TOUR_LOCALES.includes(locale) ? version.title : article.title;
  const wasUpdated =
    version.updatedAt.getTime() - version.createdAt.getTime() > 24 * 60 * 60 * 1000;

  return (
    <div className={styles.articleContainer}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <PageAlternates alternates={articleAlternates(article)} />
      <Breadcrumb
        label={common.breadcrumb.label}
        items={[
          { name: common.breadcrumb.home, url: localizePath("/", locale) },
          { name: common.breadcrumb.journal, url: localizePath("/articles", locale) },
          { name: version.title, url: articleHref(article.slug, locale) },
        ]}
      />
      <a href={localizePath("/articles", locale)} className={styles.backLink}>
        {t.back}
      </a>
      <header className={styles.articleHeader}>
        <span className={styles.eyebrow}>{t.eyebrow}</span>
        <Title level={1} className={styles.title}>
          {version.title}
        </Title>
        <div className={styles.accentLine} />
        <Paragraph className={styles.meta}>
          {fmtRich(t.publishedOn, {
            date: (
              <time dateTime={version.createdAt.toISOString()}>
                {formatDate(version.createdAt, locale)}
              </time>
            ),
          })}
          {wasUpdated && (
            <>
              {" · "}
              {fmtRich(t.updatedOn, {
                date: (
                  <time dateTime={version.updatedAt.toISOString()}>
                    {formatDate(version.updatedAt, locale)}
                  </time>
                ),
              })}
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
            {t.relatedTitle}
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
          <p className={styles.ctaSubtitle}>{t.ctaText}</p>
          <div className={styles.ctaActions}>
            <a
              href={whatsappLink(
                settings.contactPhone,
                fmt(t.whatsappMessage, { title: teamTitle })
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaWhatsapp}
              data-track="article_cta"
            >
              <FontAwesomeIcon icon={faWhatsapp} />
              {t.whatsappCta}
            </a>
            <Button as="a" href={localizePath("/contact", locale)} variant="secondary">
              {t.formCta}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
