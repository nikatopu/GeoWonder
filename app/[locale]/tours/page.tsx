import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import ToursView, { type SearchableTour } from "./ToursView";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import FAQ from "@/components/organisms/FAQ";
import { tourCardSelect, toTourCard } from "@/lib/related";
import { ORGANIZATION_ID, absoluteUrl, buildMetadata } from "@/lib/seo";
import { isLocale, localizePath, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";

// Admin saves refresh it at once (lib/revalidate.ts); see the layout.
export const revalidate = 86400;

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { pages, common } = getMessages(locale);
  return buildMetadata({
    title: pages.tours.meta.title,
    description: pages.tours.meta.description,
    path: "/tours",
    locale,
    defaultImageAlt: common.meta.ogImageAlt,
  });
}

/**
 * Every tour, in the page's language where it has been translated. Tours
 * without a translation are still listed, in English, with a badge, so no
 * language's catalogue is ever missing a tour.
 */
export default async function ToursPage({ params }: PageProps) {
  const { locale: param } = await params;
  if (!isLocale(param)) notFound();
  const locale: Locale = param;
  const { pages, common, faqs } = getMessages(locale);

  const rows = await prisma.tour.findMany({
    select: {
      ...tourCardSelect(locale),
      longDescription: true,
      translations: {
        where: { locale },
        select: { title: true, shortDescription: true, longDescription: true },
      },
    },
    orderBy: { position: "asc" },
  });

  const tours: SearchableTour[] = rows.map((tour) => ({
    ...toTourCard(tour, locale),
    // Search reads a trimmed description; cards only need the basics.
    searchText: (tour.translations[0]?.longDescription ?? tour.longDescription).slice(0, 1500),
  }));

  const toursSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: tours.map((tour, index) => ({
      "@type": "ListItem",
      position: index + 1,
      // Point at the tour's own page so each one can rank in its own right.
      url: absoluteUrl(tour.href),
      item: {
        "@type": "TouristTrip",
        name: tour.title,
        description: tour.shortDescription,
        image: tour.featureImageUrl,
        url: absoluteUrl(tour.href),
        provider: { "@id": ORGANIZATION_ID },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toursSchema) }}
      />
      <Breadcrumb
        label={common.breadcrumb.label}
        items={[
          { name: common.breadcrumb.home, url: localizePath("/", locale) },
          { name: common.breadcrumb.tours, url: localizePath("/tours", locale) },
        ]}
      />
      <ToursView tours={tours} t={pages.tours} />
      {/* Questions and FAQ schema both come from messages/<locale>/faqs.json. */}
      <FAQ faqs={faqs.tour} heading={common.faq.heading} eyebrow={common.faq.eyebrow} />
    </>
  );
}
