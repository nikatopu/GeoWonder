import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { TourForm } from "@/components/organisms/Admin/TourForm";
import TourTranslationForm from "@/components/organisms/Admin/TourTranslationForm";
import TranslationTabs, { type TranslationTab } from "@/components/organisms/Admin/TranslationTabs";
import Heading from "@/components/atoms/Title";
import { LOCALE_INFO, TRANSLATION_LOCALES } from "@/lib/i18n";

/**
 * The English tour plus one tab per language. Translations start from
 * content/tours/<locale>/*.md (`npm run tour-translations`) and are edited
 * here afterwards; photos are shared, only their captions are translated.
 */
export default async function EditTourPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const tour = await prisma.tour.findUnique({
    where: { id: (await params).id },
    include: { galleryImages: true, translations: true },
  });

  if (!tour) {
    notFound();
  }

  const { translations, ...english } = tour;
  const tabs: TranslationTab[] = [
    { key: "en", label: "English", state: "original" },
    ...TRANSLATION_LOCALES.map((locale) => ({
      key: locale,
      label: LOCALE_INFO[locale].nativeName,
      sublabel: LOCALE_INFO[locale].englishName,
      dir: LOCALE_INFO[locale].dir,
      state: translations.some((t) => t.locale === locale)
        ? ("translated" as const)
        : ("missing" as const),
    })),
  ];

  return (
    <div>
      <Heading level={1}>Edit Tour</Heading>
      <TranslationTabs
        tabs={tabs}
        panels={{
          en: <TourForm initialData={english} />,
          ...Object.fromEntries(
            TRANSLATION_LOCALES.map((locale) => [
              locale,
              <TourTranslationForm
                key={locale}
                tour={{ id: tour.id, slug: tour.slug }}
                locale={locale}
                english={{
                  title: tour.title,
                  shortDescription: tour.shortDescription,
                  longDescription: tour.longDescription,
                  metaTitle: tour.metaTitle,
                  metaDescription: tour.metaDescription,
                  faqs: tour.faqs,
                  galleryImages: tour.galleryImages.map(({ url, title, description }) => ({
                    url,
                    title,
                    description,
                  })),
                }}
                initial={translations.find((t) => t.locale === locale) ?? null}
              />,
            ])
          ),
        }}
      />
    </div>
  );
}
