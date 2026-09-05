import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import ToursView, { type TourWithGallery } from "./ToursView";
import Breadcrumb from "@/components/atoms/Breadcrumb";
import FAQ from "@/components/organisms/FAQ";
import { tourFaqs } from "@/lib/faqs";
import { tourHref } from "@/lib/tours";

export const revalidate = 300;

const BASE_URL = "https://www.geowonder.tours";

export const metadata: Metadata = {
  title: "Tours",
  description:
    "Discover the best of Georgia with our expertly crafted tour packages. View stunning photos of Georgian landscapes, from the Caucasus Mountains to the Black Sea coast.",
  alternates: {
    canonical: "https://www.geowonder.tours/tours",
  },
};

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
        touristType: ["Adventure", "Cultural", "Nature"],
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toursSchema) }}
      />
      <Breadcrumb items={[{ name: "Home", url: "/" }, { name: "Tours" }]} />
      <ToursView initialTours={tours as TourWithGallery[]} />
      {/* Questions and FAQ schema both come from lib/faqs.ts. */}
      <FAQ faqs={tourFaqs} />
    </>
  );
}
