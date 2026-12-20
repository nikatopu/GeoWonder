import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import prisma from "@/lib/prisma";
import { getSettings, whatsappLink } from "@/lib/settings";
import { parseFaqs } from "@/lib/faqs";
import { ORGANIZATION_ID, absoluteUrl, buildMetadata, truncate } from "@/lib/seo";
import { articlesForTour, relatedTours } from "@/lib/related";
import { tourHref } from "@/lib/tours";
import {
  DEFAULT_LOCALE,
  LOCALES,
  TOUR_LOCALES,
  fmt,
  isLocale,
  localizePath,
  type Locale,
} from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";
import { PageAlternates } from "@/lib/i18n/client";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import Markdown from "@/components/atoms/Markdown";
import ImageCarousel from "@/components/organisms/ImageCarousel";
import FAQ from "@/components/organisms/FAQ";
import TourCard from "@/components/organisms/TourCard";
import styles from "./Tour.module.scss";

// Admin saves refresh it at once (lib/revalidate.ts); see the layout.
export const revalidate = 86400;

// Slugs not prerendered still render: previous slugs 301 to the current one,
// and a language without a translation redirects to the English page.
export const dynamicParams = true;

type PageProps = { params: Promise<{ locale: string; slug: string }> };

/**
 * Accepts a slug, a previous slug or a raw id. Only the current slug renders;
 * the other two 301 to it, so old links and rankings carry over to one URL.
 * Loads the page language's translation and which languages exist.
 */
async function findTour(slugOrId: string, locale: Locale) {
  return prisma.tour.findFirst({
    where: {
      OR: [
        { slug: slugOrId },
        { id: slugOrId },
        { previousSlugs: { has: slugOrId } },
      ],
    },
    include: {
      galleryImages: true,
      translations: { select: { locale: true } },
    },
  }).then(async (tour) => {
    if (!tour) return null;
    const translation =
      locale === DEFAULT_LOCALE
        ? null
        : await prisma.tourTranslation.findUnique({
            where: { tourId_locale: { tourId: tour.id, locale } },
          });
    return { tour, translation };
  });
}

type Found = NonNullable<Awaited<ReturnType<typeof findTour>>>;

/** The tour's URL in English and in every language it has been translated into. */
function tourAlternates(tour: Found["tour"]): Partial<Record<Locale, string>> {
  const translated = new Set(tour.translations.map((t) => t.locale));
  return Object.fromEntries(
    LOCALES.filter((l) => l === DEFAULT_LOCALE || translated.has(l)).map((l) => [
      l,
      tourHref(tour, l),
    ])
  );
}

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const tours = await prisma.tour.findMany({
    where: { slug: { not: null } },
    select: { slug: true, translations: { select: { locale: true } } },
  });

  return tours
    .filter(
      (tour) =>
        params.locale === DEFAULT_LOCALE ||
        tour.translations.some((t) => t.locale === params.locale)
    )
    .map((tour) => ({ slug: tour.slug as string }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const found = await findTour(slug, locale);
  const { pages, common } = getMessages(locale);

  if (!found || (locale !== DEFAULT_LOCALE && !found.translation)) {
    return { title: common.notFound.metaTitle, robots: { index: false } };
  }
  const { tour, translation } = found;
  const title = translation?.title ?? tour.title;
  const metaTitle = translation ? translation.metaTitle : tour.metaTitle;
  const metaDescription = translation ? translation.metaDescription : tour.metaDescription;
  const shortDescription = translation?.shortDescription ?? tour.shortDescription;

  return buildMetadata({
    title: metaTitle?.trim() || fmt(pages.tour.metaTitle, { title }),
    description:
      metaDescription?.trim() ||
      truncate(fmt(pages.tour.metaDescription, { description: shortDescription }), 160),
    path: `/tours/${tour.slug ?? tour.id}`,
    locale,
    alternates: tourAlternates(tour),
    imageFromRouteFile: true, // the photo card in ./opengraph-image.tsx
  });
}

export default async function TourPage({ params }: PageProps) {
  const { locale: param, slug } = await params;
  if (!isLocale(param)) notFound();
  const locale: Locale = param;
  const [found, settings] = await Promise.all([findTour(slug, locale), getSettings()]);

  if (!found) notFound();
  const { tour, translation } = found;
  // Not translated into this language (yet): the English page is the real one.
  // Temporary, because a translation can be added in the admin at any time.
  if (locale !== DEFAULT_LOCALE && !translation) redirect(tourHref(tour, DEFAULT_LOCALE));
  if (tour.slug && tour.slug !== slug) permanentRedirect(tourHref(tour, locale));

  const { pages, common, faqs } = getMessages(locale);
  const t = pages.tour;
  const title = translation?.title ?? tour.title;
  const shortDescription = translation?.shortDescription ?? tour.shortDescription;
  const longDescription = translation?.longDescription ?? tour.longDescription;
  const ownFaqs = parseFaqs(translation ? translation.faqs : tour.faqs);
  const captions = (translation?.galleryCaptions ?? {}) as Record<
    string,
    { title?: string; description?: string } | undefined
  >;
  const slides = tour.galleryImages.map((image) => ({
    ...image,
    title: captions[image.url]?.title?.trim() || image.title,
    description: captions[image.url]?.description?.trim() || image.description,
  }));
  const alternates = tourAlternates(tour);
  const canonical = absoluteUrl(tourHref(tour, locale));

  const [moreTours, guides] = await Promise.all([
    relatedTours(tour, locale),
    articlesForTour(tour, locale),
  ]);

  const tourSchema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${canonical}#trip`,
    name: title,
    description: shortDescription,
    inLanguage: locale,
    image: [tour.featureImageUrl, ...tour.galleryImages.map((i) => i.url)],
    url: canonical,
    provider: { "@id": ORGANIZATION_ID },
    itinerary: {
      "@type": "ItemList",
      itemListElement: slides.map((image, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "TouristAttraction",
          name: image.title,
          description: image.description,
          image: image.url,
        },
      })),
    },
    ...(guides.length > 0
      ? {
          subjectOf: guides.map((g) => ({
            "@type": "Article",
            headline: g.title,
            url: absoluteUrl(g.href),
          })),
        }
      : {}),
  };

  // Messages reach a team that reads English, Russian and Georgian, so pages
  // in other languages name the tour by its English title.
  const teamTitle = TOUR_LOCALES.includes(locale) ? title : tour.title;
  const whatsappHref = whatsappLink(
    settings.contactPhone,
    fmt(t.whatsappMessage, { tour: teamTitle })
  );

  const enquiryHref = `${localizePath("/contact", locale)}?tour=${encodeURIComponent(
    teamTitle
  )}&image=${encodeURIComponent(tour.galleryImages[0]?.url ?? tour.featureImageUrl)}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tourSchema) }}
      />
      <PageAlternates alternates={alternates} />

      <header className={styles.hero}>
        <Image
          src={tour.featureImageUrl}
          alt={title}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>{t.eyebrow}</span>
          <Title level={1} className={styles.heroTitle}>
            {title}
          </Title>
          <div className={styles.accentLine} />
          <p className={styles.heroSubtitle}>{shortDescription}</p>
          <ul className={styles.quickFacts}>
            {t.quickFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.whatsappButton} ${styles.heroWhatsapp}`}
            data-track="tour_hero"
            data-track-tour={tour.title}
          >
            <FontAwesomeIcon icon={faWhatsapp} />
            {t.askCta}
          </a>
        </div>
      </header>

      <div className={styles.breadcrumbBar}>
        <Breadcrumb
          label={common.breadcrumb.label}
          items={[
            { name: common.breadcrumb.home, url: localizePath("/", locale) },
            { name: common.breadcrumb.tours, url: localizePath("/tours", locale) },
            { name: title, url: tourHref(tour, locale) },
          ]}
        />
      </div>

      <article className={styles.body}>
        <div className={styles.description}>
          {/* Plain paragraphs or markdown (## headings, lists, links) both render. */}
          <Markdown locale={locale}>{longDescription}</Markdown>
        </div>

        <aside className={styles.enquiryCard}>
          <span className={styles.enquiryEyebrow}>{t.enquiry.eyebrow}</span>
          <Title level={2} className={styles.enquiryTitle}>
            {t.enquiry.title}
          </Title>
          <Paragraph className={styles.enquiryText}>{t.enquiry.text}</Paragraph>
          <p className={styles.enquiryLanguages}>{common.tourLanguages.sentence}</p>
          <div className={styles.enquiryActions}>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsappButton}
              data-track="tour_enquiry_card"
              data-track-tour={tour.title}
            >
              <FontAwesomeIcon icon={faWhatsapp} />
              {t.askCta}
            </a>
            <Button as="a" href={enquiryHref} variant="secondary">
              {t.enquiry.detailsCta}
            </Button>
          </div>
        </aside>
      </article>

      {slides.length > 0 && (
        <section className={styles.gallery}>
          <div className={styles.galleryHeader}>
            <span className={styles.eyebrow}>{t.gallery.eyebrow}</span>
            <Title level={2} className={styles.galleryTitle}>
              {t.gallery.title}
            </Title>
            <div className={styles.accentLine} />
          </div>
          <div className={styles.galleryInner}>
            <ImageCarousel slides={slides} />
          </div>
        </section>
      )}

      {ownFaqs ? (
        <FAQ faqs={ownFaqs} heading={t.faqHeading} eyebrow={common.faq.eyebrow} />
      ) : (
        // The shared questions already carry FAQPage markup on /tours.
        <FAQ
          faqs={faqs.tour}
          heading={common.faq.heading}
          eyebrow={common.faq.eyebrow}
          includeSchema={false}
        />
      )}

      {(moreTours.length > 0 || guides.length > 0) && (
        <section className={styles.related}>
          {moreTours.length > 0 && (
            <>
              <span className={styles.eyebrow}>{t.related.eyebrow}</span>
              <Title level={2} className={styles.relatedTitle}>
                {t.related.title}
              </Title>
              <div className={styles.relatedGrid}>
                {moreTours.map((related, index) => (
                  <TourCard key={related.id} tour={related} delay={index * 0.1} />
                ))}
              </div>
            </>
          )}
          {guides.length > 0 && (
            <div className={styles.guides}>
              <Title level={3} className={styles.guidesTitle}>
                {t.related.guidesTitle}
              </Title>
              <ul>
                {guides.map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      href={guide.href}
                      hrefLang={guide.inEnglish ? "en" : undefined}
                      lang={guide.inEnglish ? "en" : undefined}
                    >
                      {guide.title}
                    </Link>
                    {guide.inEnglish && (
                      <span className={styles.inEnglish}> · {common.cards.inEnglish}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className={styles.closingCta}>
        <div className={styles.accentLine} />
        <span className={styles.closingEyebrow}>{t.closing.eyebrow}</span>
        <Title level={2} className={styles.closingTitle}>
          {t.closing.title}
        </Title>
        <Paragraph className={styles.closingText}>{t.closing.text}</Paragraph>
        <div className={styles.closingActions}>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappButton}
            data-track="tour_closing_cta"
            data-track-tour={tour.title}
          >
            <FontAwesomeIcon icon={faWhatsapp} />
            {t.closing.whatsappCta}
          </a>
          <Button as="a" href={enquiryHref} variant="secondary">
            {t.closing.formCta}
          </Button>
        </div>
        <Link href={localizePath("/tours", locale)} className={styles.backLink}>
          <span className={styles.backArrow} aria-hidden="true">←</span> {t.closing.back}
        </Link>
      </section>
    </>
  );
}
