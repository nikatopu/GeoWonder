import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Settings } from "@prisma/client";
import Header from "@/components/organisms/Header";
import Footer from "@/components/organisms/Footer";
import { AppProvider } from "@/lib/AppContext";
import { getSettings } from "@/lib/settings";
import StickyContactBar from "@/components/organisms/StickyContactBar";
import { ConsentProvider } from "@/lib/ConsentContext";
import Analytics from "@/components/organisms/Analytics";
import LeadTracker from "@/components/organisms/LeadTracker";
import CookieBanner from "@/components/organisms/CookieBanner";
import LanguageNotice from "@/components/organisms/LanguageNotice";
import { LANGUAGE_NOTICE_SCRIPT } from "@/components/organisms/LanguageNotice/script";
import LanguageSuggestion from "@/components/organisms/LanguageSuggestion";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { AnimatePresence } from "framer-motion";
import {
  BASE_URL,
  GUIDE_LANGUAGES,
  ORGANIZATION_ID,
  SITE_NAME,
  WEBSITE_ID,
} from "@/lib/seo";
import { GOOGLE_BUSINESS_URL } from "@/lib/settings";
import { LOCALES, LOCALE_INFO, TOUR_LOCALES, isLocale, type Locale } from "@/lib/i18n";
import { getMessages, languageSuggestions } from "@/lib/i18n/messages";
import { I18nProvider, LocalePreferenceSync } from "@/lib/i18n/client";

const buildOrganizationSchema = (settings: Settings, description: string) => ({
  "@context": "https://schema.org",
  "@type": ["TravelAgency", "LocalBusiness"],
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: "GeoWonder Tours",
  url: BASE_URL,
  logo: `${BASE_URL}/geowonder-round.png`,
  image: `${BASE_URL}/geowonder-full.jpeg`,
  description,
  foundingDate: "2013",
  // No public office: we are a service-area business, reachable around the clock.
  address: {
    "@type": "PostalAddress",
    addressCountry: "GE",
    addressLocality: "Tbilisi",
  },
  areaServed: [
    {
      "@type": "Country",
      name: "Georgia",
      sameAs: "https://en.wikipedia.org/wiki/Georgia_(country)",
    },
    { "@type": "City", name: "Tbilisi" },
    { "@type": "City", name: "Batumi" },
    { "@type": "City", name: "Kutaisi" },
  ],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    opens: "00:00",
    closes: "23:59",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: settings.contactPhone,
    email: settings.contactEmail,
    areaServed: "GE",
    // The languages we actually speak with guests, not the site's languages.
    availableLanguage: GUIDE_LANGUAGES,
    hoursAvailable: {
      "@type": "OpeningHoursSpecification",
      opens: "00:00",
      closes: "23:59",
    },
  },
  knowsLanguage: GUIDE_LANGUAGES,
  telephone: settings.contactPhone,
  email: settings.contactEmail,
  sameAs: [
    settings.instagramUrl,
    settings.facebookUrl,
    settings.tiktokUrl,
    GOOGLE_BUSINESS_URL,
  ].filter(Boolean),
});

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  alternateName: "GeoWonder Tours",
  url: BASE_URL,
  inLanguage: [...LOCALES],
  publisher: { "@id": ORGANIZATION_ID },
};

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

// Keeps the settings query on an ISR schedule so pages stay statically
// rendered instead of going dynamic just to read a phone number.
//
// Every admin save already revalidates the whole site at once (refreshSite in
// lib/revalidate.ts), so this timer is only a safety net for database changes
// made outside the admin (scripts/). It is long on purpose: each expiry means
// a server render, and crawlers would trigger one on nearly every visit.
// The shortest revalidate on a route wins, so no page below can go lower.
export const revalidate = 86400;

// The five languages are prerendered. Anything else under /xx/ reaches the
// isLocale check below and 404s. (No `dynamicParams = false` here: it would
// be inherited by tours and articles, whose old slugs must still redirect.)
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getMessages(locale).common.meta;

  // Pages set their own canonical, hreflang and Open Graph via lib/seo.ts.
  return {
    title: { template: `%s | ${SITE_NAME}`, default: t.defaultTitle },
    description: t.defaultDescription,
    openGraph: { siteName: SITE_NAME, locale: LOCALE_INFO[locale].og, type: "website" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale: param } = await params;
  if (!isLocale(param)) notFound();
  const locale: Locale = param;
  const messages = getMessages(locale);
  const settings = await getSettings();
  // Pages in a language we do not guide in say so up front.
  const needsLanguageNotice = !TOUR_LOCALES.includes(locale);

  return (
    <html lang={locale} dir={LOCALE_INFO[locale].dir} suppressHydrationWarning>
      <head>
        {needsLanguageNotice && (
          // Hides a notice the visitor already closed before it paints.
          <script dangerouslySetInnerHTML={{ __html: LANGUAGE_NOTICE_SCRIPT }} />
        )}
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              buildOrganizationSchema(settings, messages.common.meta.organizationDescription)
            ),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <I18nProvider locale={locale} messages={messages.common}>
          <ConsentProvider>
            <Analytics />
            <LeadTracker />
            <AppProvider initialSettings={settings}>
              <AnimatePresence mode="wait">
                <Header key={"header"} />
                <main>
                  {needsLanguageNotice && <LanguageNotice />}
                  {children}
                </main>
                <Footer key={"footer"} />
              </AnimatePresence>
              <StickyContactBar />
            </AppProvider>
            <CookieBanner />
          </ConsentProvider>
          <LanguageSuggestion suggestions={languageSuggestions()} />
          <LocalePreferenceSync />
        </I18nProvider>
        {/* Cookieless page counts for every visitor, consent or not. */}
        <VercelAnalytics />
      </body>
    </html>
  );
}
