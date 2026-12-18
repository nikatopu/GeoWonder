import type { Faq } from "@/lib/faqs";
import type { LandingSlug } from "@/lib/i18n/messages";

/**
 * Commercial landing pages (private guide, driver, transfers, regional hubs)
 * and day-by-day itineraries. Each one's text, in every language, is under
 * its slug in messages/<locale>/landing.json; this file holds only what does
 * not change with the language. Rendered by components/organisms/LandingPage
 * through app/[locale]/[page]/page.tsx, at /<slug> and /<locale>/<slug>.
 */

export type LandingPageConfig = {
  slug: LandingSlug;
  kind: "service" | "itinerary";
  /** Tours shown as cards, in order. Current or previous tour slugs both work. */
  tourSlugs: string[];
  /** Tour whose photo fills the hero. Defaults to the first listed tour. */
  heroTour?: string;
};

export const LANDING_PAGES: LandingPageConfig[] = [
  {
    slug: "private-tour-guide-tbilisi",
    kind: "service",
    tourSlugs: ["tbilisi", "mtskheta", "kazbegi", "kakheti-1", "gori", "vardzia"],
  },
  {
    slug: "private-driver-georgia",
    kind: "service",
    tourSlugs: ["kazbegi", "svaneti", "kakheti-1", "bakuriani-and-borjomi", "vardzia", "racha"],
  },
  {
    slug: "tbilisi-airport-transfer",
    kind: "service",
    tourSlugs: ["tbilisi", "mtskheta", "kutaisi-1", "batumi-1"],
  },
  {
    slug: "day-trips-from-tbilisi",
    kind: "service",
    tourSlugs: [
      "kazbegi",
      "kakheti-1",
      "kakheti-2",
      "mtskheta",
      "gori",
      "vardzia",
      "tsalka",
      "bakuriani-and-borjomi",
    ],
  },
  {
    slug: "tours-from-batumi",
    kind: "service",
    tourSlugs: ["batumi-1", "batumi-2", "batumi-3", "guria"],
  },
  {
    slug: "tours-from-kutaisi",
    kind: "service",
    tourSlugs: ["kutaisi-1", "kutaisi-2", "racha", "svaneti"],
  },
  {
    slug: "georgia-wine-tours",
    kind: "service",
    tourSlugs: ["kakheti-1", "kakheti-2", "gori", "georgian-cuisine"],
  },
  {
    slug: "georgia-itinerary-5-days",
    kind: "itinerary",
    tourSlugs: [
      "tbilisi-city-tour",
      "mtskheta-jvari-tour-from-tbilisi",
      "kazbegi-day-tour-from-tbilisi",
      "sighnaghi-kakheti-wine-tour",
      "uplistsikhe-gori-tour",
      "georgian-food-tour",
    ],
  },
  {
    slug: "georgia-itinerary-7-days",
    kind: "itinerary",
    tourSlugs: [
      "tbilisi-city-tour",
      "kazbegi-day-tour-from-tbilisi",
      "sighnaghi-kakheti-wine-tour",
      "telavi-gremi-kvareli-wine-tour",
      "uplistsikhe-gori-tour",
      "prometheus-cave-martvili-canyon-tour",
    ],
  },
  {
    slug: "georgia-itinerary-10-days",
    kind: "itinerary",
    tourSlugs: [
      "tbilisi-city-tour",
      "mtskheta-jvari-tour-from-tbilisi",
      "kazbegi-day-tour-from-tbilisi",
      "sighnaghi-kakheti-wine-tour",
      "uplistsikhe-gori-tour",
      "borjomi-bakuriani-day-trip",
      "vardzia-rabati-day-trip",
      "gelati-motsameta-tskaltubo-tour",
      "batumi-city-tour",
    ],
  },
];

export function findLandingPage(slug: string): LandingPageConfig | undefined {
  return LANDING_PAGES.find((page) => page.slug === slug);
}

/** One landing page's text in one language (messages/<locale>/landing.json). */
export type LandingCopy = {
  /** Without the " | GeoWonder" suffix the layout adds. ≤ 50 chars. */
  metaTitle: string;
  /** 140–160 chars. */
  metaDescription: string;
  /** Short label for the breadcrumb. */
  breadcrumb: string;
  eyebrow: string;
  /** The page's single <h1>. */
  heading: string;
  intro: string;
  /** Three to five short chips, e.g. "Guides in English, Russian & Georgian". */
  quickFacts: string[];
  /** Pre-filled WhatsApp opening message. */
  whatsappMessage: string;
  /** Itineraries only: the stops, in order, for TouristTrip structured data. */
  itinerary?: string[];
  /** Markdown bodies: paragraphs, lists, `###` sub-headings and internal links. */
  sections: { heading: string; body: string }[];
  tours?: { heading: string; intro?: string };
  faqs: Faq[];
  closing: { heading: string; text: string };
};
