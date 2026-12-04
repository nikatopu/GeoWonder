import type React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import FAQ from "@/components/organisms/FAQ";
import TourCard from "@/components/organisms/TourCard";
import type { LandingPageContent } from "@/lib/landing";
import { findToursBySlugs } from "@/lib/related";
import { getSettings, telLink, whatsappLink } from "@/lib/settings";
import { BASE_URL, ORGANIZATION_ID, buildMetadata } from "@/lib/seo";
import { UI } from "@/lib/i18n";
import styles from "./LandingPage.module.scss";

export function landingMetadata(content: LandingPageContent): Metadata {
  return buildMetadata({
    title: content.metaTitle,
    description: content.metaDescription,
    path: content.path,
    locale: content.locale,
  });
}

/**
 * Commercial landing page (private guide, driver, transfers, regional hubs).
 * Copy lives in content/landing/*.ts; this renders it with a WhatsApp call to
 * action at the top, the tours it recommends, and page-specific FAQs.
 */
export default async function LandingPage({
  content,
}: {
  content: LandingPageContent;
}) {
  const locale = content.locale ?? "en";
  const ui = UI[locale];
  const [settings, tours, heroTours] = await Promise.all([
    getSettings(),
    findToursBySlugs(content.tours?.slugs ?? []),
    findToursBySlugs(content.heroTour ? [content.heroTour] : []),
  ]);
  const whatsappHref = whatsappLink(settings.contactPhone, content.whatsappMessage);
  const placement = content.path.slice(1);
  const heroImage = (heroTours[0] ?? tours[0])?.featureImageUrl;
  const isLanguageHome = content.path === ui.home;

  const itinerarySchema = content.itinerary && {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${BASE_URL}${content.path}#trip`,
    name: content.heading,
    description: content.metaDescription,
    url: `${BASE_URL}${content.path}`,
    provider: { "@id": ORGANIZATION_ID },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: content.itinerary.length,
      itemListElement: content.itinerary.map((stop, index) => ({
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
            url: `${BASE_URL}/tours/${tour.slug ?? tour.id}`,
          })),
        }
      : {}),
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${BASE_URL}${content.path}#service`,
    name: content.heading,
    description: content.metaDescription,
    url: `${BASE_URL}${content.path}`,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: { "@type": "Country", name: "Georgia" },
    ...(tours.length > 0
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: content.tours?.heading,
            itemListElement: tours.map((tour) => ({
              "@type": "TouristTrip",
              name: tour.title,
              url: `${BASE_URL}/tours/${tour.slug ?? tour.id}`,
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

      <LangScope lang={locale}>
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
            <span className={styles.eyebrow}>{content.eyebrow}</span>
            <Title level={1} className={styles.heroTitle}>
              {content.heading}
            </Title>
            <div className={styles.accentLine} />
            <p className={styles.heroIntro}>{content.intro}</p>
            <ul className={styles.quickFacts}>
              {content.quickFacts.map((fact) => (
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
                {ui.whatsappCta}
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

        {!isLanguageHome && (
          <div className={styles.breadcrumbBar}>
            <Breadcrumb
              items={[
                { name: ui.homeLabel, url: ui.home },
                { name: content.breadcrumb, url: content.path },
              ]}
            />
          </div>
        )}

        <article className={styles.body}>
          {content.sections.map((section) => (
            <section key={section.heading} className={styles.section}>
              <Title level={2} className={styles.sectionTitle}>
                {section.heading}
              </Title>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{section.body}</ReactMarkdown>
            </section>
          ))}
        </article>

        {tours.length > 0 && content.tours && (
          <section className={styles.tours}>
            <span className={styles.eyebrowDark}>{ui.toursEyebrow}</span>
            <Title level={2} className={styles.toursTitle}>
              {content.tours.heading}
            </Title>
            {content.tours.intro && (
              <Paragraph className={styles.toursIntro}>{content.tours.intro}</Paragraph>
            )}
            <div className={styles.toursGrid}>
              {tours.map((tour, index) => (
                <TourCard key={tour.id} tour={tour} delay={index * 0.08} />
              ))}
            </div>
          </section>
        )}

        <FAQ faqs={content.faqs} heading={ui.faqHeading} eyebrow={ui.faqEyebrow} />

        <section className={styles.closing}>
          <div className={styles.accentLine} />
          <Title level={2} className={styles.closingTitle}>
            {content.closing.heading}
          </Title>
          <Paragraph className={styles.closingText}>{content.closing.text}</Paragraph>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappButton}
            data-track={`${placement}_closing`}
          >
            <FontAwesomeIcon icon={faWhatsapp} />
            {ui.whatsappCta}
          </a>
        </section>
      </LangScope>
    </>
  );
}

/** Marks non-English content with its language; English pages keep their markup unchanged. */
function LangScope({ lang, children }: { lang: string; children: React.ReactNode }) {
  return lang === "en" ? <>{children}</> : <div lang={lang}>{children}</div>;
}
