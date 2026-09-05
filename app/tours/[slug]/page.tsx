import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import prisma from "@/lib/prisma";
import { getSettings, whatsappLink } from "@/lib/settings";
import { tourFaqs } from "@/lib/faqs";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import ImageCarousel from "@/components/organisms/ImageCarousel";
import FAQ from "@/components/organisms/FAQ";
import styles from "./Tour.module.scss";

export const revalidate = 300;

const BASE_URL = "https://www.geowonder.tours";

/**
 * Accepts either a slug or a raw id, so links keep working for any tour whose
 * slug has not been backfilled yet (see `npm run backfill-tour-slugs`).
 */
async function findTour(slugOrId: string) {
  return prisma.tour.findFirst({
    where: { OR: [{ slug: slugOrId }, { id: slugOrId }] },
    include: { galleryImages: true },
  });
}

export async function generateStaticParams() {
  const tours = await prisma.tour.findMany({
    where: { slug: { not: null } },
    select: { slug: true },
  });

  return tours.map((tour) => ({ slug: tour.slug as string }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tour = await findTour(slug);

  if (!tour) return { title: "Tour Not Found" };

  const canonical = `${BASE_URL}/tours/${tour.slug ?? tour.id}`;

  return {
    title: tour.title,
    description: tour.shortDescription,
    alternates: { canonical },
    openGraph: {
      title: `${tour.title} | GeoWonder`,
      description: tour.shortDescription,
      url: canonical,
      siteName: "GeoWonder",
      type: "article",
      images: [{ url: tour.featureImageUrl, alt: tour.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${tour.title} | GeoWonder`,
      description: tour.shortDescription,
      images: [tour.featureImageUrl],
    },
  };
}

export default async function TourPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [tour, settings] = await Promise.all([findTour(slug), getSettings()]);

  if (!tour) notFound();

  const canonical = `${BASE_URL}/tours/${tour.slug ?? tour.id}`;

  const tourSchema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.shortDescription,
    image: [tour.featureImageUrl, ...tour.galleryImages.map((i) => i.url)],
    url: canonical,
    touristType: ["Adventure", "Cultural", "Nature"],
    provider: {
      "@type": "TravelAgency",
      name: "GeoWonder",
      url: BASE_URL,
      telephone: settings.contactPhone,
    },
    itinerary: {
      "@type": "ItemList",
      itemListElement: tour.galleryImages.map((image, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: image.title,
        description: image.description,
      })),
    },
  };

  const enquiryHref = `/contact?tour=${encodeURIComponent(
    tour.title
  )}&image=${encodeURIComponent(tour.galleryImages[0]?.url ?? tour.featureImageUrl)}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tourSchema) }}
      />

      <header className={styles.hero}>
        <Image
          src={tour.featureImageUrl}
          alt={tour.title}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>GeoWonder Tour</span>
          <Title level={1} className={styles.heroTitle}>
            {tour.title}
          </Title>
          <div className={styles.accentLine} />
          <p className={styles.heroSubtitle}>{tour.shortDescription}</p>
        </div>
      </header>

      <div className={styles.breadcrumbBar}>
        <Breadcrumb
          items={[
            { name: "Home", url: "/" },
            { name: "Tours", url: "/tours" },
            { name: tour.title },
          ]}
        />
      </div>

      <article className={styles.body}>
        <div className={styles.description}>
          {tour.longDescription
            .split(/\n{2,}/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean)
            .map((paragraph, index) => (
              <Paragraph key={index}>{paragraph}</Paragraph>
            ))}
        </div>

        <aside className={styles.enquiryCard}>
          <span className={styles.enquiryEyebrow}>Planning This Trip</span>
          <Title level={2} className={styles.enquiryTitle}>
            Built around you
          </Title>
          <Paragraph className={styles.enquiryText}>
            We do not run this as a fixed package. The route, the pace and how
            long you spend in each place are all shaped around your group — so
            the details, and the price, come from a short conversation rather
            than a booking form.
          </Paragraph>
          <div className={styles.enquiryActions}>
            <a
              href={whatsappLink(
                settings.contactPhone,
                `Hello! I'd like to ask about the "${tour.title}" tour.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsappButton}
            >
              <FontAwesomeIcon icon={faWhatsapp} />
              Ask About This Tour
            </a>
            <Button as="a" href={enquiryHref} variant="secondary">
              Send Us the Details
            </Button>
          </div>
        </aside>
      </article>

      {tour.galleryImages.length > 0 && (
        <section className={styles.gallery}>
          <div className={styles.galleryHeader}>
            <span className={styles.eyebrow}>Along the Way</span>
            <Title level={2} className={styles.galleryTitle}>
              What You Will See
            </Title>
            <div className={styles.accentLine} />
          </div>
          <div className={styles.galleryInner}>
            <ImageCarousel slides={tour.galleryImages} />
          </div>
        </section>
      )}

      <FAQ faqs={tourFaqs} />

      <section className={styles.closingCta}>
        <div className={styles.accentLine} />
        <span className={styles.closingEyebrow}>Ready When You Are</span>
        <Title level={2} className={styles.closingTitle}>
          Let&apos;s plan your {tour.title}
        </Title>
        <Paragraph className={styles.closingText}>
          Tell us roughly when you are travelling and how many of you there are.
          We will come back the same day with a route and a price.
        </Paragraph>
        <div className={styles.closingActions}>
          <a
            href={whatsappLink(
              settings.contactPhone,
              `Hello! I'd like to ask about the "${tour.title}" tour.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappButton}
          >
            <FontAwesomeIcon icon={faWhatsapp} />
            Message Us on WhatsApp
          </a>
          <Button as="a" href={enquiryHref} variant="secondary">
            Use the Contact Form
          </Button>
        </div>
        <Link href="/tours" className={styles.backLink}>
          ← Browse all tours
        </Link>
      </section>
    </>
  );
}
