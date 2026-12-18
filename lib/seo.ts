import type { Metadata } from "next";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_INFO,
  allLocalePaths,
  localizePath,
  type Locale,
} from "@/lib/i18n";

/** Single source for absolute URLs and shared metadata. */

export const BASE_URL = "https://www.geowonder.tours";
export const SITE_NAME = "GeoWonder";
export const DEFAULT_OG_IMAGE = "/opengraph-image";

/** Stable JSON-LD ids, so every page's schema points at the same entities. */
export const ORGANIZATION_ID = `${BASE_URL}/#organization`;
export const WEBSITE_ID = `${BASE_URL}/#website`;

/** Languages tours are led in (the site itself is translated into more). */
export const GUIDE_LANGUAGES = ["English", "Russian", "Georgian"];

export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${BASE_URL}${path === "/" ? "" : path}`;
}

type BuildMetadataInput = {
  /** Page title — the root layout appends " | GeoWonder". */
  title: string;
  description: string;
  /** The page's path without a language prefix, e.g. "/tours". */
  path: string;
  /** Language of this version of the page. */
  locale: Locale;
  /**
   * The page's URL in each language it exists in. Defaults to every
   * language at `path`; tours and articles pass only their translations.
   */
  alternates?: Partial<Record<Locale, string>>;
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
  /** Alt text of the default social card, in the page's language. */
  defaultImageAlt?: string;
};

/**
 * hreflang links: each version of a page lists every version, itself
 * included. English is the x-default — the page for everyone else, and the
 * homepage that sends first-time visitors on to their own language.
 */
export function languageAlternates(paths: Partial<Record<Locale, string>>) {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    const path = paths[locale];
    if (path) languages[locale] = absoluteUrl(path);
  }
  if (Object.keys(languages).length < 2) return undefined;
  const fallback = paths[DEFAULT_LOCALE];
  if (fallback) languages["x-default"] = absoluteUrl(fallback);
  return languages;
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
  locale,
  alternates,
  image,
  imageFromRouteFile = false,
  type = "website",
  absoluteTitle = false,
  publishedTime,
  modifiedTime,
  defaultImageAlt = "GeoWonder — private tours in Georgia",
}: BuildMetadataInput): Metadata {
  const versions = alternates ?? allLocalePaths(path);
  const url = absoluteUrl(versions[locale] ?? localizePath(path, locale));
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  // Pages without their own photo use the branded card from
  // app/opengraph-image.tsx.
  const images = imageFromRouteFile ? undefined : [
    image
      ? { url: image.url, alt: image.alt, width: image.width, height: image.height }
      : {
          url: DEFAULT_OG_IMAGE,
          alt: defaultImageAlt,
          width: 1200,
          height: 630,
        },
  ];
  const otherLocales = LOCALES.filter((l) => l !== locale && versions[l]);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(versions) },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: LOCALE_INFO[locale].og,
      ...(otherLocales.length
        ? { alternateLocale: otherLocales.map((l) => LOCALE_INFO[l].og) }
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
