// middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import {
  COUNTRY_LOCALE,
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  localeFromLanguageList,
  parseAcceptLanguage,
  type Locale,
} from "@/lib/i18n/config";

const secret = new TextEncoder().encode(process.env.JWT_SECRET_KEY);

/** API reads the public site itself makes. Everything else under /api is admin-only. */
const PUBLIC_API_GETS = ["/api/tours/public", "/api/gallery", "/api/settings/public"];

/** Crawlers and link-preview fetchers always get the URL they asked for. */
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|whatsapp|telegram|vkshare|pinterest|lighthouse|headless|validator/i;

async function hasValidSession(req: NextRequest): Promise<boolean> {
  const session = req.cookies.get("session")?.value;
  if (!session) return false;
  try {
    await jwtVerify(session, secret);
    return true;
  } catch {
    return false;
  }
}

async function adminGate(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/")) {
    const isPublicRead =
      (req.method === "GET" || req.method === "HEAD") &&
      PUBLIC_API_GETS.includes(pathname);

    if (pathname === "/api/auth/login" || isPublicRead) {
      return NextResponse.next();
    }

    // API callers get a 401 rather than a redirect to an HTML login page.
    return (await hasValidSession(req))
      ? NextResponse.next()
      : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Admin pages: redirect to login without a valid session.
  return (await hasValidSession(req))
    ? NextResponse.next()
    : NextResponse.redirect(new URL("/login", req.url));
}

/**
 * Should this request to the English homepage be sent to the visitor's own
 * language? Only for a person arriving from outside — typing the address,
 * a bookmark, a search result — never for a crawler, a prefetch, or a click
 * on our own site (someone who followed a link to the English homepage meant it).
 */
function isFreshVisit(req: NextRequest): boolean {
  const headers = req.headers;
  if (req.method !== "GET") return false;
  if (BOT.test(headers.get("user-agent") ?? "")) return false;
  if (headers.has("rsc") || headers.has("next-router-prefetch") || headers.get("purpose") === "prefetch") {
    return false;
  }
  const dest = headers.get("sec-fetch-dest");
  if (dest && dest !== "document") return false;
  if (headers.get("sec-fetch-site") === "same-origin") return false;
  // Browsers without Fetch Metadata still send the page they came from.
  const referer = headers.get("referer");
  if (referer) {
    try {
      if (new URL(referer).host === req.nextUrl.host) return false;
    } catch {
      // Malformed referer: treat as external.
    }
  }
  return true;
}

/**
 * The visitor's language, in order: the one they chose before (the cookie
 * mirrors localStorage), their browser's language list, the country they
 * are browsing from (only when the browser names none of our languages),
 * then English.
 */
function preferredLocale(req: NextRequest): Locale {
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;

  const fromBrowser = localeFromLanguageList(parseAcceptLanguage(req.headers.get("accept-language")));
  if (fromBrowser) return fromBrowser;

  const country = req.headers.get("x-vercel-ip-country")?.toUpperCase();
  return (country && COUNTRY_LOCALE[country]) || DEFAULT_LOCALE;
}

/**
 * Public site routing. English has no prefix (/tours) and every other
 * language does (/ka/tours). Pages are all rendered by app/[locale]/…, so:
 *  - /ka/…, /ru/…, /de/…, /ar/… pass straight through;
 *  - /en/… redirects to the bare URL, so English has one address per page;
 *  - everything else is English and is rewritten to /en/… internally.
 * The bare homepage additionally sends first-time visitors to their language.
 */
function localeRouting(req: NextRequest): NextResponse {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];

  if (first === DEFAULT_LOCALE) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }

  if (isLocale(first)) return NextResponse.next();

  if (pathname === "/" && isFreshVisit(req)) {
    const locale = preferredLocale(req);
    if (locale !== DEFAULT_LOCALE) {
      const url = req.nextUrl.clone();
      url.pathname = `/${locale}`;
      // 307: the choice depends on the visitor, so it must never be cached as permanent.
      const response = NextResponse.redirect(url, 307);
      response.headers.set("Vary", "Accept-Language, Cookie");
      return response;
    }
  }

  const url = req.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/") || pathname.startsWith("/admin")) {
    return adminGate(req);
  }
  if (pathname === "/login" || pathname.startsWith("/login/")) {
    return NextResponse.next();
  }
  return localeRouting(req);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/:path*",
    /*
     * Every page, but not Next.js internals, files with an extension
     * (sitemap.xml, llms.txt, images, the IndexNow key) or generated
     * social images, which live at their real /<locale>/… path.
     */
    "/((?!api/|admin|_next/|_vercel/|.*\\.[^/]+$|(?:.*/)?opengraph-image).*)",
  ],
};
