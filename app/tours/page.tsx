import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import ToursView, { type TourWithGallery } from "./ToursView";
import Breadcrumb from "@/components/atoms/Breadcrumb";

export const revalidate = 300;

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
      item: {
        "@type": "TouristTrip",
        name: tour.title,
        description: tour.shortDescription,
        image: tour.featureImageUrl,
        url: "https://www.geowonder.tours/tours",
        touristType: ["Adventure", "Cultural", "Nature"],
      },
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How long are your tours?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our tours range from 1-day excursions to multi-week adventures across Georgia. Each tour page includes the exact duration.",
        },
      },
      {
        "@type": "Question",
        name: "Do you offer private tours?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, we specialize in creating custom private tours tailored to your interests, schedule, and group size. Contact us to design your perfect Georgian adventure.",
        },
      },
      {
        "@type": "Question",
        name: "What is the best time to visit Georgia?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Georgia is a year-round destination. Spring (April–June) and autumn (September–November) offer mild weather and stunning scenery. Summer is ideal for mountain treks, while winter is perfect for skiing in the Caucasus.",
        },
      },
      {
        "@type": "Question",
        name: "Are your tours suitable for families?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Absolutely. We offer family-friendly tours that combine cultural experiences, nature, and Georgian hospitality at a comfortable pace.",
        },
      },
      {
        "@type": "Question",
        name: "What is included in the tour price?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Tour inclusions vary by package but typically cover transportation, experienced guides, and selected meals. Contact us for full details on any specific tour.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toursSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Breadcrumb items={[{ name: "Home", url: "/" }, { name: "Tours" }]} />
      <ToursView initialTours={tours as TourWithGallery[]} />
    </>
  );
}
