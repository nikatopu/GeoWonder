/**
 * The site's text, one JSON file per page group and language:
 *
 *   messages/<locale>/common.json   header, footer, buttons, banners, 404
 *   messages/<locale>/home.json     the homepage
 *   messages/<locale>/pages.json    tours, articles, gallery, contact, privacy
 *   messages/<locale>/landing.json  service and itinerary pages, keyed by slug
 *   messages/<locale>/faqs.json     the shared tour and contact FAQs
 *
 * English is the source. Each translation is typed against it, so a missing
 * key fails the build; `node scripts/check-translations.mjs` also checks
 * placeholders, link targets and plural forms.
 *
 * Server only: client components receive just `common` via I18nProvider, so
 * page copy is never shipped to the browser twice.
 */
import type { Locale } from "./config";

import enCommon from "@/messages/en/common.json";
import enHome from "@/messages/en/home.json";
import enPages from "@/messages/en/pages.json";
import enLanding from "@/messages/en/landing.json";
import enFaqs from "@/messages/en/faqs.json";
import kaCommon from "@/messages/ka/common.json";
import kaHome from "@/messages/ka/home.json";
import kaPages from "@/messages/ka/pages.json";
import kaLanding from "@/messages/ka/landing.json";
import kaFaqs from "@/messages/ka/faqs.json";
import ruCommon from "@/messages/ru/common.json";
import ruHome from "@/messages/ru/home.json";
import ruPages from "@/messages/ru/pages.json";
import ruLanding from "@/messages/ru/landing.json";
import ruFaqs from "@/messages/ru/faqs.json";
import deCommon from "@/messages/de/common.json";
import deHome from "@/messages/de/home.json";
import dePages from "@/messages/de/pages.json";
import deLanding from "@/messages/de/landing.json";
import deFaqs from "@/messages/de/faqs.json";
import arCommon from "@/messages/ar/common.json";
import arHome from "@/messages/ar/home.json";
import arPages from "@/messages/ar/pages.json";
import arLanding from "@/messages/ar/landing.json";
import arFaqs from "@/messages/ar/faqs.json";

export type CommonMessages = typeof enCommon;
export type HomeMessages = typeof enHome;
export type PagesMessages = typeof enPages;
export type LandingMessages = typeof enLanding;
export type LandingSlug = keyof LandingMessages;
export type FaqMessages = typeof enFaqs;

export type Messages = {
  common: CommonMessages;
  home: HomeMessages;
  pages: PagesMessages;
  landing: LandingMessages;
  faqs: FaqMessages;
};

const MESSAGES: Record<Locale, Messages> = {
  en: { common: enCommon, home: enHome, pages: enPages, landing: enLanding, faqs: enFaqs },
  ka: { common: kaCommon, home: kaHome, pages: kaPages, landing: kaLanding, faqs: kaFaqs },
  ru: { common: ruCommon, home: ruHome, pages: ruPages, landing: ruLanding, faqs: ruFaqs },
  de: { common: deCommon, home: deHome, pages: dePages, landing: deLanding, faqs: deFaqs },
  ar: { common: arCommon, home: arHome, pages: arPages, landing: arLanding, faqs: arFaqs },
};

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}

/**
 * The language-suggestion strings of every language. The suggestion is
 * written in the language it suggests, so the banner needs all of them.
 */
export function languageSuggestions() {
  return Object.fromEntries(
    (Object.keys(MESSAGES) as Locale[]).map((locale) => {
      const { suggestion, suggestionAction, suggestionDismiss } = MESSAGES[locale].common.language;
      return [locale, { suggestion, suggestionAction, suggestionDismiss }];
    })
  ) as Record<Locale, { suggestion: string; suggestionAction: string; suggestionDismiss: string }>;
}
