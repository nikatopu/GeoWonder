/**
 * Languages of the public site, and how they map onto URLs.
 *
 * English is the default and has no prefix, so every URL that existed before
 * the site was translated still works unchanged: /tours, /contact. The others
 * live under their language code: /ka/tours, /ru/tours, /de/tours, /ar/tours.
 * Internally every page is rendered by app/[locale]/…; middleware.ts rewrites
 * unprefixed URLs to /en/… and redirects anyone typing /en/… back to the bare URL.
 *
 * Safe to import anywhere: middleware (edge), server and client components.
 */

export const LOCALES = ["en", "ka", "ru", "de", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Languages content can be translated into (everything but the default). */
export const TRANSLATION_LOCALES = LOCALES.filter(
  (locale): locale is Exclude<Locale, "en"> => locale !== DEFAULT_LOCALE
);

type LocaleInfo = {
  /** The language's name in itself — what a speaker looks for in a menu. */
  nativeName: string;
  englishName: string;
  dir: "ltr" | "rtl";
  /** BCP 47 tag for Intl formatting (dates, plurals). */
  intl: string;
  /** Open Graph locale. */
  og: string;
};

export const LOCALE_INFO: Record<Locale, LocaleInfo> = {
  en: { nativeName: "English", englishName: "English", dir: "ltr", intl: "en-US", og: "en_US" },
  ka: { nativeName: "ქართული", englishName: "Georgian", dir: "ltr", intl: "ka-GE", og: "ka_GE" },
  ru: { nativeName: "Русский", englishName: "Russian", dir: "ltr", intl: "ru-RU", og: "ru_RU" },
  de: { nativeName: "Deutsch", englishName: "German", dir: "ltr", intl: "de-DE", og: "de_DE" },
  // Western digits, matching the numbers used in the Arabic copy.
  ar: { nativeName: "العربية", englishName: "Arabic", dir: "rtl", intl: "ar-u-nu-latn", og: "ar_AR" },
};

/**
 * Languages our guides and drivers actually lead tours in. The site is
 * translated into more languages than this; pages in the others say so.
 */
export const TOUR_LOCALES: readonly Locale[] = ["en", "ru", "ka"];

/** A saved language choice: localStorage is the record, the cookie lets the server honour it. */
export const LOCALE_STORAGE_KEY = "geowonder-locale";
export const LOCALE_COOKIE = "gw_locale";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** The language a public URL is in. */
export function localeFromPath(pathname: string | null | undefined): Locale {
  const first = pathname?.split("/")[1];
  return isLocale(first) && first !== DEFAULT_LOCALE ? first : DEFAULT_LOCALE;
}

/** "/ka/tours" → "/tours", "/ka" → "/". Unprefixed paths come back unchanged. */
export function stripLocale(pathname: string): string {
  const first = pathname.split("/")[1];
  if (!isLocale(first)) return pathname || "/";
  const rest = pathname.slice(first.length + 1);
  return rest === "" ? "/" : rest;
}

/**
 * Pages 2+ of the journal (/articles?page=N) are prerendered at this internal
 * path, /<locale>/articles/pages/N, and middleware.ts serves them under their
 * public URL. It is never a public address itself.
 */
export const ARTICLE_PAGES_PATH = "/articles/pages/";

/**
 * A locale-less path as visitors see it. During prerendering the pathname is
 * the internal one, so client code that builds links from it maps it back.
 */
export function publicPath(bare: string): string {
  return bare.startsWith(ARTICLE_PAGES_PATH) ? "/articles" : bare;
}

const UNLOCALIZED = /^\/(api|admin|login|_next|_vercel)(\/|$)/;

/**
 * The URL of a site path in a language: ("/tours", "ka") → "/ka/tours",
 * ("/", "ka") → "/ka", ("/tours", "en") → "/tours". External links, anchors
 * and admin or API paths are returned untouched.
 */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//") || UNLOCALIZED.test(path)) return path;
  const bare = stripLocale(path);
  if (locale === DEFAULT_LOCALE) return bare;
  return bare === "/" ? `/${locale}` : bare.startsWith("/?") || bare.startsWith("/#")
    ? `/${locale}${bare.slice(1)}`
    : `/${locale}${bare}`;
}

/** Every language's URL for a page that exists in all of them. */
export function allLocalePaths(path: string): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((l) => [l, localizePath(path, l)])) as Record<Locale, string>;
}

/**
 * Countries whose visitors most likely read one of our languages, used only
 * when the browser's own language list names none of them. Ukraine is left
 * out on purpose: its visitors get English unless their browser asks otherwise.
 */
export const COUNTRY_LOCALE: Record<string, Locale> = {
  GE: "ka",
  RU: "ru", BY: "ru", KZ: "ru", KG: "ru", TJ: "ru", UZ: "ru", TM: "ru", AM: "ru", AZ: "ru", MD: "ru",
  DE: "de", AT: "de", CH: "de", LI: "de", LU: "de",
  SA: "ar", AE: "ar", QA: "ar", KW: "ar", BH: "ar", OM: "ar", JO: "ar", LB: "ar", IQ: "ar",
  EG: "ar", SY: "ar", YE: "ar", LY: "ar", TN: "ar", DZ: "ar", MA: "ar", SD: "ar", PS: "ar", MR: "ar",
};

/**
 * The first supported language in a browser's preference list, e.g. from
 * Accept-Language ("ka-GE,ka;q=0.9,en;q=0.8") or navigator.languages.
 */
export function localeFromLanguageList(languages: readonly string[]): Locale | null {
  for (const tag of languages) {
    const base = tag.trim().toLowerCase().split(/[-_]/)[0];
    if (isLocale(base)) return base;
  }
  return null;
}

/** Parses an Accept-Language header into tags, most preferred first. */
export function parseAcceptLanguage(header: string | null): string[] {
  if (!header) return [];
  return header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { tag: tag.trim(), q: q ? Number(q.slice(2)) : 1, index };
    })
    .filter((entry) => entry.tag && entry.tag !== "*" && entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)
    .map((entry) => entry.tag);
}
