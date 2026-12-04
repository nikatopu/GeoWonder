import type { Metadata, Viewport } from "next";
import type { Settings } from "@prisma/client";
import Header from "@/components/organisms/Header";
import Footer from "@/components/organisms/Footer";
import "./global.scss";
import { AppProvider } from "@/lib/AppContext";
import { getSettings } from "@/lib/settings";
import StickyContactBar from "@/components/organisms/StickyContactBar";
import { ConsentProvider } from "@/lib/ConsentContext";
import Analytics from "@/components/organisms/Analytics";
import LeadTracker from "@/components/organisms/LeadTracker";
import CookieBanner from "@/components/organisms/CookieBanner";
import HtmlLang from "@/components/organisms/HtmlLang";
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

const buildOrganizationSchema = (settings: Settings) => ({
  "@context": "https://schema.org",
  "@type": ["TravelAgency", "LocalBusiness"],
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: "GeoWonder Tours",
  url: BASE_URL,
  logo: `${BASE_URL}/geowonder-round.png`,
  image: `${BASE_URL}/geowonder-full.jpeg`,
  description:
    "Private, fully customizable tours across Georgia with local guides speaking English, Russian and Georgian. Day trips, multi-day journeys, drivers and airport transfers.",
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
  inLanguage: ["en", "ru"],
  publisher: { "@id": ORGANIZATION_ID },
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    template: "%s | GeoWonder",
    default: "GeoWonder | Private Tours & Local Guides in Georgia",
  },
  description:
    "Private, fully customizable tours across Georgia with local guides in English, Russian and Georgian. Message us on WhatsApp 24/7 to plan your trip.",
  applicationName: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // Pages set their own canonical and Open Graph via lib/seo.ts — nothing is
  // set here, because anything set here leaks into pages that forget theirs.
  openGraph: {
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#375E41",
};

// Keeps the settings query on an ISR schedule so pages stay statically
// rendered instead of going dynamic just to read a phone number.
export const revalidate = 3600;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildOrganizationSchema(settings)),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <ConsentProvider>
          <Analytics />
          <LeadTracker />
          <AppProvider initialSettings={settings}>
            <AnimatePresence mode="wait">
              <Header key={"header"} />
              <main>{children}</main>
              <Footer key={"footer"} />
            </AnimatePresence>
            <StickyContactBar />
          </AppProvider>
          <CookieBanner />
        </ConsentProvider>
        <HtmlLang />
        {/* Cookieless page counts for every visitor, consent or not. */}
        <VercelAnalytics />
      </body>
    </html>
  );
}
