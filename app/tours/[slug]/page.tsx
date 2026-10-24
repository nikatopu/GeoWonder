import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import prisma from "@/lib/prisma";
import { getSettings, whatsappLink } from "@/lib/settings";
import { parseFaqs, tourFaqs } from "@/lib/faqs";
import { BASE_URL, ORGANIZATION_ID, buildMetadata, truncate } from "@/lib/seo";
import { articlesForTour, relatedTours } from "@/lib/related";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import Button from "@/components/atoms/Button";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import ImageCarousel from "@/components/organisms/ImageCarousel";
import FAQ from "@/components/organisms/FAQ";
import TourCard from "@/components/organisms/TourCard";
import styles from "./Tour.module.scss";

export const revalidate = 300;

const QUICK_FACTS = [
  "Private — just your group",
  "Fully customizable route & pace",
  "Guides in English, Russian & Georgian",
  "Answers on WhatsApp 24/7",
];

/**
 * Accepts a slug, a previous slug or a raw id. Only the current slug renders;
 * the other two 301 to it, so old links and rankings carry over to one URL.
 */
async function findTour(slugOrId: string) {
  return prisma.tour.findFirst({
    where: {
      OR: [
        { slug: slugOrId },
        { id: slugOrId },
        { previousSlugs: { has: slugOrId } },
      ],
    },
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

  if (!tour) return { title: "Tour Not Found", robots: { index: false } };

  return buildMetadata({
    title: tour.metaTitle?.trim() || `${tour.title} | Private Tour`,
    description:
      tour.metaDescription?.trim() ||
      truncate(
        `${tour.shortDescription} Private and fully customizable — message us on WhatsApp for a quote.`,
        160
      ),
    path: `/tours/${tour.slug ?? tour.id}`,
    imageFromRouteFile: true, // the photo card in ./opengraph-image.tsx
  });
}

export default async function TourPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [tour, settings] = await Promise.all([findTour(slug), getSettings()]);

  if (!tour) notFound();
  if (tour.slug && tour.slug !== slug) permanentRedirect(`/tours/${tour.slug}`);

  const canonical = `${BASE_URL}/tours/${tour.slug ?? tour.id}`;
  const ownFaqs = parseFaqs(tour.faqs);
  const [moreTours, guides] = await Promise.all([
    relatedTours(tour),
    articlesForTour(tour),
  ]);

  const tourSchema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${canonical}#trip`,
    name: tour.title,
    description: tour.shortDescription,
    image: [tour.featureImageUrl, ...tour.galleryImages.map((i) => i.url)],
    url: canonical,
    provider: { "@id": ORGANIZATION_ID },
    itinerary: {
      "@type": "ItemList",
      itemListElement: tour.galleryImages.map((image, index) => ({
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
            url: `${BASE_URL}/articles/${g.slug}`,
          })),
        }
      : {}),
  };

  const whatsappHref = whatsappLink(
    settings.contactPhone,
    `Hello! I'd like to ask about the "${tour.title}" tour.`
  );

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
          <span className={styles.eyebrow}>Private Tour in Georgia</span>
          <Title level={1} className={styles.heroTitle}>
            {tour.title}
          </Title>
          <div className={styles.accentLine} />
          <p className={styles.heroSubtitle}>{tour.shortDescription}</p>
          <ul className={styles.quickFacts}>
            {QUICK_FACTS.map((fact) => (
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
            Ask About This Tour
          </a>
        </div>
      </header>

      <div className={styles.breadcrumbBar}>
        <Breadcrumb
          items={[
            { name: "Home", url: "/" },
            { name: "Tours", url: "/tours" },
            { name: tour.title, url: `/tours/${tour.slug ?? tour.id}` },
          ]}
        />
      </div>

      <article className={styles.body}>
        <div className={styles.description}>
          {/* Plain paragraphs or markdown (## headings, lists, links) both render. */}
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {tour.longDescription}
          </ReactMarkdown>
        </div>

        <aside className={styles.enquiryCard}>
          <span className={styles.enquiryEyebrow}>Planning This Trip</span>
          <Title level={2} className={styles.enquiryTitle}>
            Make this tour your own
          </Title>
          <Paragraph className={styles.enquiryText}>
            This route is a starting point, not a fixed package. The stops,
            the pace and how long you spend in each place are all shaped around
            your group — so the details, and the price, come from a short
            conversation rather than a booking form.
          </Paragraph>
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
              Highlights of This Tour
            </Title>
            <div className={styles.accentLine} />
          </div>
          <div className={styles.galleryInner}>
            <ImageCarousel slides={tour.galleryImages} />
          </div>
        </section>
      )}

      {ownFaqs ? (
        <FAQ faqs={ownFaqs} heading="Questions About This Tour" />
      ) : (
        // The shared questions already carry FAQPage markup on /tours.
        <FAQ faqs={tourFaqs} includeSchema={false} />
      )}

      {(moreTours.length > 0 || guides.length > 0) && (
        <section className={styles.related}>
          {moreTours.length > 0 && (
            <>
              <span className={styles.eyebrow}>Keep Exploring</span>
              <Title level={2} className={styles.relatedTitle}>
                Tours to Combine With This One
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
                Read before you go
              </Title>
              <ul>
                {guides.map((guide) => (
                  <li key={guide.slug}>
                    <Link href={`/articles/${guide.slug}`}>{guide.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className={styles.closingCta}>
        <div className={styles.accentLine} />
        <span className={styles.closingEyebrow}>Ready When You Are</span>
        <Title level={2} className={styles.closingTitle}>
          Let&apos;s plan your trip
        </Title>
        <Paragraph className={styles.closingText}>
          Tell us roughly when you are travelling and how many of you there are.
          We will come back with a route and a price — usually the same day.
        </Paragraph>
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
