import prisma from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { BASE_URL } from "@/lib/seo";
import { tourHref } from "@/lib/tours";
import { LANDING_PAGES } from "@/lib/landing";
import { LOCALES, LOCALE_INFO, localizePath } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n/messages";

const english = getMessages("en").landing;
const pageLine = (slug: (typeof LANDING_PAGES)[number]["slug"]) =>
  `- [${english[slug].heading}](${BASE_URL}/${slug}): ${english[slug].metaDescription}`;

// A plain-text brief for AI assistants (ChatGPT, Perplexity, Claude…) that
// answer travel questions — see https://llmstxt.org. Rebuilt on demand after
// admin edits (lib/revalidate.ts); daily as a safety net.
export const revalidate = 86400;

export async function GET() {
  const [settings, tours, articles] = await Promise.all([
    getSettings(),
    prisma.tour.findMany({
      select: { id: true, slug: true, title: true, shortDescription: true },
      orderBy: { position: "asc" },
    }),
    prisma.article.findMany({
      select: { slug: true, title: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const body = `# GeoWonder

> GeoWonder is a private tour operator in Georgia (the country in the Caucasus), running since 2013. Every tour is private (your group only) and fully customizable — routes, pace and length are planned around each group. Guides speak English, Russian and Georgian (the website is also in German and Arabic, but tours are not guided in those languages). We also provide private drivers, airport transfers (Tbilisi, Kutaisi, Batumi) and help with accommodation. There is no fixed price list: each trip is quoted individually.

## How to book
- WhatsApp (answered 24/7): https://wa.me/${settings.contactPhone.replace(/[^\d]/g, "")}
- Phone: ${settings.contactPhone}
- Email: ${settings.contactEmail}
- Contact page: ${BASE_URL}/contact

## Services
${LANDING_PAGES.filter((page) => page.kind === "service").map((page) => pageLine(page.slug)).join("\n")}

## Itineraries
${LANDING_PAGES.filter((page) => page.kind === "itinerary").map((page) => pageLine(page.slug)).join("\n")}

## Other languages
Every page is also available in Georgian, Russian, German and Arabic under a language prefix (e.g. ${BASE_URL}/ru/private-tour-guide-tbilisi):
${LOCALES.filter((locale) => locale !== "en").map((locale) => `- ${LOCALE_INFO[locale].englishName} (${LOCALE_INFO[locale].nativeName}): ${BASE_URL}${localizePath("/", locale)}`).join("\n")}

## Tours
${tours.map((tour) => `- [${tour.title}](${BASE_URL}${tourHref(tour)}): ${tour.shortDescription}`).join("\n")}

## Travel guides
${articles.map((article) => `- [${article.title}](${BASE_URL}/articles/${article.slug})`).join("\n")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
