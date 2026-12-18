import type { Metadata, Viewport } from "next";
import { BASE_URL, SITE_NAME } from "@/lib/seo";
import "./global.scss";

/**
 * Pass-through root. The documents themselves are built by the layouts below
 * it, because <html lang dir> depends on the section: app/[locale]/layout.tsx
 * (the public site, in five languages), app/admin/layout.tsx and
 * app/login/layout.tsx. This file exists so app/not-found.tsx has a parent.
 */
export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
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
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#375E41",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
