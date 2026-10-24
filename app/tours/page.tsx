import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import ToursView, { type TourWithGallery } from "./ToursView";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import FAQ from "@/components/organisms/FAQ";
import { tourFaqs } from "@/lib/faqs";
import { tourHref } from "@/lib/tours";
import { BASE_URL, ORGANIZATION_ID, buildMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Private Tours in Georgia",
  description:
    "Private, fully customizable tours across Georgia: Tbilisi, Kazbegi, Kakheti, Svaneti, Batumi and more. English, Russian and Georgian guides. Ask on WhatsApp.",
  path: "/tours",
});

export default async function ToursPage() {
  const tours = await prisma.tour.findMany({
    include: { galleryImages: true },
    orderBy: { position: "asc" },
  });

  const toursSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: tours.map((tour, index) => ({
      "@type": "ListItem",
      position: index + 1,
      // Point at the tour's own page so each one can rank in its own right.
      url: `${BASE_URL}${tourHref(tour)}`,
      item: {
        "@type": "TouristTrip",
        name: tour.title,
        description: tour.shortDescription,
        image: tour.featureImageUrl,
        url: `${BASE_URL}${tourHref(tour)}`,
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
        items={[
          { name: "Home", url: "/" },
          { name: "Tours", url: "/tours" },
        ]}
      />
      {/* Cards only need the basics; search reads a trimmed description. */}
      <ToursView
        initialTours={tours.map((tour) => ({
          ...tour,
          longDescription: tour.longDescription.slice(0, 1500),
          faqs: null,
          galleryImages: [],
        })) as TourWithGallery[]}
      />
      {/* Questions and FAQ schema both come from lib/faqs.ts. */}
      <FAQ faqs={tourFaqs} />
    </>
  );
}
