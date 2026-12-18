import type { Metadata } from "next";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import Markdown from "@/components/atoms/Markdown";
import FAQ from "@/components/organisms/FAQ";
import TourCard from "@/components/organisms/TourCard";
import type { LandingCopy, LandingPageConfig } from "@/lib/landing";
import { findToursBySlugs } from "@/lib/related";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { ORGANIZATION_ID, absoluteUrl, buildMetadata } from "@/lib/seo";
import { localizePath, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";
import styles from "./LandingPage.module.scss";

export function landingCopy(page: LandingPageConfig, locale: Locale): LandingCopy {
  return getMessages(locale).landing[page.slug];
}

export function landingMetadata(page: LandingPageConfig, locale: Locale): Metadata {
  const copy = landingCopy(page, locale);
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: `/${page.slug}`,
    locale,
    defaultImageAlt: getMessages(locale).common.meta.ogImageAlt,
  });
}

/**
 * Commercial landing page (private guide, driver, transfers, regional hubs)
 * or itinerary. The copy is in messages/<locale>/landing.json; this renders
 * it with a WhatsApp call to action at the top, the tours it recommends, and
 * page-specific FAQs.
 */
export default async function LandingPage({
  page,
  locale,
}: {
  page: LandingPageConfig;
  locale: Locale;
}) {
  const copy = landingCopy(page, locale);
  const { common } = getMessages(locale);
  const [settings, tours, heroTours] = await Promise.all([
    getSettings(),
    findToursBySlugs(page.tourSlugs, locale),
    findToursBySlugs(page.heroTour ? [page.heroTour] : [], locale),
  ]);
  const whatsappHref = whatsappLink(settings.contactPhone, copy.whatsappMessage);
  const placement = page.slug;
  const heroImage = (heroTours[0] ?? tours[0])?.featureImageUrl;
  const pageUrl = absoluteUrl(localizePath(`/${page.slug}`, locale));

  const itinerarySchema = copy.itinerary && {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${pageUrl}#trip`,
    name: copy.heading,
    description: copy.metaDescription,
    url: pageUrl,
    inLanguage: locale,
    provider: { "@id": ORGANIZATION_ID },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: copy.itinerary.length,
      itemListElement: copy.itinerary.map((stop, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: { "@type": "TouristDestination", name: stop },
      })),
    },
    ...(tours.length > 0
      ? {
          subTrip: tours.map((tour) => ({
            "@type": "TouristTrip",
            name: tour.title,
            url: absoluteUrl(tour.href),
          })),
        }
      : {}),
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: copy.heading,
    description: copy.metaDescription,
    url: pageUrl,
    inLanguage: locale,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: { "@type": "Country", name: "Georgia" },
    ...(tours.length > 0
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: copy.tours?.heading,
            itemListElement: tours.map((tour) => ({
              "@type": "TouristTrip",
              name: tour.title,
              url: absoluteUrl(tour.href),
            })),
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itinerarySchema || serviceSchema),
        }}
      />

      <>
        <header className={styles.hero}>
          {heroImage && (
            <Image
              src={heroImage}
              alt=""
              fill
              priority
              sizes="100vw"
              style={{ objectFit: "cover" }}
            />
          )}
          <div className={styles.heroOverlay} />
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>{copy.eyebrow}</span>
            <Title level={1} className={styles.heroTitle}>
              {copy.heading}
            </Title>
            <div className={styles.accentLine} />
            <p className={styles.heroIntro}>{copy.intro}</p>
            <ul className={styles.quickFacts}>
              {copy.quickFacts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <div className={styles.heroActions}>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappButton}
                data-track={`${placement}_hero`}
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                {common.contact.whatsappCta}
              </a>
              <a
                href={telLink(settings.contactPhone)}
                className={styles.callButton}
                data-track={`${placement}_hero`}
              >
                <FontAwesomeIcon icon={faPhone} />
                {settings.contactPhone}
              </a>
            </div>
          </div>
        </header>

        <div className={styles.breadcrumbBar}>
          <Breadcrumb
            label={common.breadcrumb.label}
            items={[
              { name: common.breadcrumb.home, url: localizePath("/", locale) },
              { name: copy.breadcrumb, url: localizePath(`/${page.slug}`, locale) },
            ]}
          />
        </div>

        <article className={styles.body}>
          {copy.sections.map((section) => (
            <section key={section.heading} className={styles.section}>
              <Title level={2} className={styles.sectionTitle}>
                {section.heading}
              </Title>
              <Markdown locale={locale}>{section.body}</Markdown>
            </section>
          ))}
        </article>

        {tours.length > 0 && copy.tours && (
          <section className={styles.tours}>
            <span className={styles.eyebrowDark}>{common.nav.tours}</span>
            <Title level={2} className={styles.toursTitle}>
              {copy.tours.heading}
            </Title>
            {copy.tours.intro && (
              <Paragraph className={styles.toursIntro}>{copy.tours.intro}</Paragraph>
            )}
            <div className={styles.toursGrid}>
              {tours.map((tour, index) => (
                <TourCard key={tour.id} tour={tour} delay={index * 0.08} />
              ))}
            </div>
          </section>
        )}

        <FAQ faqs={copy.faqs} heading={common.faq.heading} eyebrow={common.faq.eyebrow} />

        <section className={styles.closing}>
          <div className={styles.accentLine} />
          <Title level={2} className={styles.closingTitle}>
            {copy.closing.heading}
          </Title>
          <Paragraph className={styles.closingText}>{copy.closing.text}</Paragraph>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappButton}
            data-track={`${placement}_closing`}
          >
            <FontAwesomeIcon icon={faWhatsapp} />
            {common.contact.whatsappCta}
          </a>
        </section>
      </>
    </>
  );
}
