import { notFound } from "next/navigation";
import LandingPage, { landingMetadata } from "@/components/organisms/LandingPage";
import { LANDING_PAGES, findLandingPage } from "@/lib/landing";
import { LOCALES, isLocale } from "@/lib/i18n";

/**
 * Every service and itinerary page in every language: /private-driver-georgia,
 * /ka/private-driver-georgia, … The slugs are listed in lib/landing.ts and
 * nothing else is accepted here, so unknown one-segment URLs are a 404.
 */
// Admin saves refresh it at once (lib/revalidate.ts); see the layout.
export const revalidate = 86400;
export const dynamicParams = false;

type PageProps = { params: Promise<{ locale: string; page: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => LANDING_PAGES.map((page) => ({ locale, page: page.slug })));
}

async function resolve(params: PageProps["params"]) {
  const { locale, page: slug } = await params;
  const page = findLandingPage(slug);
  if (!isLocale(locale) || !page) notFound();
  return { locale, page };
}

export async function generateMetadata({ params }: PageProps) {
  const { locale, page } = await resolve(params);
  return landingMetadata(page, locale);
}

export default async function Page({ params }: PageProps) {
  const { locale, page } = await resolve(params);
  return <LandingPage page={page} locale={locale} />;
}
