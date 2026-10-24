import type { Faq } from "@/lib/faqs";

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
