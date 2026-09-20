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
import CookieBanner from "@/components/organisms/CookieBanner";
import { AnimatePresence } from "framer-motion";

const buildOrganizationSchema = (settings: Settings) => ({
  "@context": "https://schema.org",
  "@type": ["TravelAgency", "LocalBusiness"],
  name: "GeoWonder",
  url: "https://www.geowonder.tours",
  logo: "https://www.geowonder.tours/geowonder-round.png",
  image: "https://www.geowonder.tours/geowonder-full.jpeg",
  description:
    "Discover the beauty of Georgia with GeoWonder. We offer unique tours, breathtaking landscapes, and authentic cultural experiences.",
  address: {
    "@type": "PostalAddress",
    addressCountry: "GE",
    addressLocality: "Tbilisi",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: settings.contactPhone,
    availableLanguage: ["English", "Georgian"],
  },
  telephone: settings.contactPhone,
  email: settings.contactEmail,
  sameAs: [settings.instagramUrl, settings.facebookUrl, settings.tiktokUrl].filter(
    Boolean
  ),
  areaServed: "Georgia",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.geowonder.tours"),
  title: {
    template: "%s | GeoWonder",
    default: "GeoWonder - Unforgettable Tours in Georgia",
  },
  description:
    "Discover the beauty of Georgia with GeoWonder. We offer unique tours, breathtaking landscapes, and authentic cultural experiences.",
  keywords: [
    "Georgia tours",
    "travel Georgia",
    "Caucasus mountains",
    "Tbilisi",
    "Batumi",
    "Svaneti",
    "Kazbegi",
    "Georgian wine tour",
    "Georgian cuisine",
    "Georgian culture",
  ],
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
  icons: {
    icon: "/geowonder-full.jpeg",
  },
  alternates: {
    canonical: "https://www.geowonder.tours",
    languages: {
      en: "https://www.geowonder.tours",
      ka: "https://www.geowonder.tours/ka",
    },
  },
  openGraph: {
    title: "GeoWonder - Unforgettable Tours in Georgia",
    description:
      "Discover the beauty of Georgia with our unique tours, breathtaking landscapes, and authentic cultural experiences.",
    url: "https://www.geowonder.tours",
    siteName: "GeoWonder",
    images: [
      {
        url: "/geowonder-full.jpeg",
        width: 1200,
        height: 630,
        alt: "A stunning collage of Georgian landscapes and culture.",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GeoWonder - Unforgettable Tours in Georgia",
    description:
      "Discover the beauty of Georgia with our unique tours, breathtaking landscapes, and authentic cultural experiences.",
    images: ["/geowonder-full.jpeg"],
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
        <ConsentProvider>
          <Analytics />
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
      </body>
    </html>
  );
}
