import type { Faq } from "@/lib/faqs";
import type { Locale } from "@/lib/i18n";

/**
 * Content for a commercial landing page (private guide, driver, transfers,
 * regional hubs). Each page lives in `content/landing/<name>.ts` and is
 * rendered by `components/organisms/LandingPage`.
 */

export type LandingSection = {
  heading: string;
  /** Markdown: paragraphs, lists, `###` sub-headings and internal links. */
  body: string;
};

export type LandingPageContent = {
  /** Route, e.g. "/private-tour-guide-tbilisi". */
  path: string;
  /** Page language. Defaults to English; Russian pages live under /ru. */
  locale?: Locale;
  /**
   * Tour whose photo fills the hero. Defaults to the first listed tour; set it
   * on pages that show no tour cards (the Russian pages, whose tours are English).
   */
  heroTour?: string;
  /**
   * A multi-day route suggestion rather than a service: emits TouristTrip
   * structured data with these stops, in order, as its itinerary.
   */
  itinerary?: string[];
  /** Without the " | GeoWonder" suffix the root layout adds. ≤ 50 chars. */
  metaTitle: string;
  /** 140–160 chars. */
  metaDescription: string;
  /** Short label for the breadcrumb and footer links. */
  breadcrumb: string;
  eyebrow: string;
  /** The page's single <h1>. */
  heading: string;
  /** One or two sentences under the h1. */
  intro: string;
  /** Three to five short chips, e.g. "Guides in English, Russian & Georgian". */
  quickFacts: string[];
  /** Pre-filled WhatsApp opening message. */
  whatsappMessage: string;
  sections: LandingSection[];
  /** Tours shown as cards. Slugs may be current or previous tour slugs. */
  tours?: { heading: string; intro?: string; slugs: string[] };
  faqs: Faq[];
  closing: { heading: string; text: string };
};
