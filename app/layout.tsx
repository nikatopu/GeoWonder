import type { Metadata } from "next";
import Header from "@/components/organisms/Header";
import Footer from "@/components/organisms/Footer";
import "./global.scss";
import { AppProvider } from "@/lib/AppContext";
import { AnimatePresence } from "framer-motion";
import Script from "next/script";

const organizationSchema = {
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
    availableLanguage: ["English", "Georgian"],
  },
  sameAs: [
    "https://www.instagram.com/geowonder",
    "https://www.facebook.com/geowonder",
  ],
  areaServed: "Georgia",
};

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
  themeColor: "#6B7D47",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-T535XJ9D4J"
          strategy="afterInteractive"
        ></Script>
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-T535XJ9D4J');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <AppProvider>
          <AnimatePresence mode="wait">
            <Header key={"header"} />
            <main>{children}</main>
            <Footer key={"footer"} />
          </AnimatePresence>
        </AppProvider>
      </body>
    </html>
  );
}
