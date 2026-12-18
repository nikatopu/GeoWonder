import { ArticleForm } from "@/components/organisms/ArticleForm";
import ArticleTranslationForm from "@/components/organisms/Admin/ArticleTranslationForm";
import TranslationTabs, { type TranslationTab } from "@/components/organisms/Admin/TranslationTabs";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { LOCALE_INFO, TRANSLATION_LOCALES } from "@/lib/i18n";
import { articleTranslationState } from "@/lib/translations";
import styles from "../../Articles.module.scss";

type EditArticlePageProps = {
  params: Promise<{ id: string }>;
};

/**
 * The English article plus one tab per language. Each translation is written
 * by hand and published on its own; an article without one in a language is
 * shown there in English with an "In English" badge.
 */
export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const article = await prisma.article.findUnique({
    where: { id: (await params).id },
    include: { translations: true },
  });

  if (!article) notFound();

  const tabs: TranslationTab[] = [
    { key: "en", label: "English", state: "original" },
    ...TRANSLATION_LOCALES.map((locale) => ({
      key: locale,
      label: LOCALE_INFO[locale].nativeName,
      sublabel: LOCALE_INFO[locale].englishName,
      dir: LOCALE_INFO[locale].dir,
      state: articleTranslationState(
        article,
        article.translations.find((t) => t.locale === locale)
      ),
    })),
  ];

  const { translations, ...english } = article;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Edit Article</h1>
      </div>
      <TranslationTabs
        tabs={tabs}
        panels={{
          en: <ArticleForm initialData={english} />,
          ...Object.fromEntries(
            TRANSLATION_LOCALES.map((locale) => [
              locale,
              <ArticleTranslationForm
                key={locale}
                articleId={article.id}
                slug={article.slug}
                locale={locale}
                english={{
                  title: article.title,
                  content: article.content,
                  ctaEnabled: article.ctaEnabled,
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
