import type { Metadata } from "next";
import { type Locale, translationPair } from "@/lib/i18n";

/** Single source for absolute URLs and shared metadata. */

export const BASE_URL = "https://www.geowonder.tours";
export const SITE_NAME = "GeoWonder";
export const DEFAULT_OG_IMAGE = "/opengraph-image";

/** Stable JSON-LD ids, so every page's schema points at the same entities. */
export const ORGANIZATION_ID = `${BASE_URL}/#organization`;
export const WEBSITE_ID = `${BASE_URL}/#website`;

export const GUIDE_LANGUAGES = ["English", "Russian", "Georgian"];

export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${BASE_URL}${path === "/" ? "" : path}`;
}

type BuildMetadataInput = {
  /** Page title — the root layout appends " | GeoWonder". */
  title: string;
  description: string;
  /** Path of the canonical URL, e.g. "/tours". */
  path: string;
  image?: { url: string; alt: string; width?: number; height?: number };
  /**
   * The route has its own opengraph-image file (tours, articles). Config
   * images would override it, so none are set and the file's card is used.
   */
  imageFromRouteFile?: boolean;
  type?: "website" | "article";
  /** Skip the " | GeoWonder" suffix (used by the homepage). */
  absoluteTitle?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  /** Language of the page; Russian pages live under /ru. */
  locale?: Locale;
};

const OG_LOCALES: Record<Locale, string> = { en: "en_US", ru: "ru_RU" };

/**
 * hreflang links for a page that exists in both languages, emitted on both
 * versions so each points at the other. English is the x-default.
 */
export function languageAlternates(path: string) {
  const pair = translationPair(path);
  if (!pair) return undefined;
  return {
    en: absoluteUrl(pair.en),
    ru: absoluteUrl(pair.ru),
    "x-default": absoluteUrl(pair.en),
  };
}

/**
 * Next.js replaces — rather than merges — `openGraph` and `twitter` from the
 * root layout, so every page builds its complete set here. Without it a page
 * would inherit the homepage's og:url and title.
 */
export function buildMetadata({
  title,
  description,
  path,
  image,
  imageFromRouteFile = false,
  type = "website",
  absoluteTitle = false,
  publishedTime,
  modifiedTime,
  locale = "en",
}: BuildMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  // Pages without their own photo use the branded card from
  // app/opengraph-image.tsx.
  const images = imageFromRouteFile ? undefined : [
    image
      ? { url: image.url, alt: image.alt, width: image.width, height: image.height }
      : {
          url: DEFAULT_OG_IMAGE,
          alt: "GeoWonder — private tours in Georgia",
          width: 1200,
          height: 630,
        },
  ];

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: OG_LOCALES[locale],
      ...(translationPair(path)
        ? { alternateLocale: locale === "en" ? OG_LOCALES.ru : OG_LOCALES.en }
        : {}),
      type,
      ...(images ? { images } : {}),
      ...(type === "article" ? { publishedTime, modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(images ? { images: images.map((i) => i.url) } : {}),
    },
  };
}

/** Plain text from HTML, with entities decoded and whitespace collapsed. */
export function htmlToText(html: string): string {
  return html
    .replace(/<[^>]*>?/gm, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

/** Cuts on a word boundary and adds an ellipsis only when something was cut. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : cut.length).replace(/[,;:.\s]+$/, "")}…`;
}
