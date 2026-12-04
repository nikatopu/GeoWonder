import prisma from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { BASE_URL } from "@/lib/seo";
import { tourHref } from "@/lib/tours";
import { itineraryPages, landingPages, russianPages } from "@/content/landing";

// A plain-text brief for AI assistants (ChatGPT, Perplexity, Claude…) that
// answer travel questions — see https://llmstxt.org.
export const revalidate = 3600;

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

> GeoWonder is a private tour operator in Georgia (the country in the Caucasus), running since 2013. Every tour is private (your group only) and fully customizable — routes, pace and length are planned around each group. Guides speak English, Russian and Georgian. We also provide private drivers, airport transfers (Tbilisi, Kutaisi, Batumi) and help with accommodation. There is no fixed price list: each trip is quoted individually.

## How to book
- WhatsApp (answered 24/7): https://wa.me/${settings.contactPhone.replace(/[^\d]/g, "")}
- Phone: ${settings.contactPhone}
- Email: ${settings.contactEmail}
- Contact page: ${BASE_URL}/contact

## Services
${landingPages.map((page) => `- [${page.heading}](${BASE_URL}${page.path}): ${page.metaDescription}`).join("\n")}

## Itineraries
${itineraryPages.map((page) => `- [${page.heading}](${BASE_URL}${page.path}): ${page.metaDescription}`).join("\n")}

## In Russian (на русском)
${russianPages.map((page) => `- [${page.heading}](${BASE_URL}${page.path}): ${page.metaDescription}`).join("\n")}

## Tours
${tours.map((tour) => `- [${tour.title}](${BASE_URL}${tourHref(tour)}): ${tour.shortDescription}`).join("\n")}

## Travel guides
${articles.map((article) => `- [${article.title}](${BASE_URL}/articles/${article.slug})`).join("\n")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
