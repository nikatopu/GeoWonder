import prisma from "@/lib/prisma";
import Link from "next/link";
import Button from "@/components/atoms/Button";
import { ArticleActions } from "../../../components/organisms/ArticleActions";
import styles from "./Articles.module.scss";
import { TranslationChips } from "@/components/organisms/Admin/TranslationTabs";
import { TRANSLATION_LOCALES } from "@/lib/i18n";
import { articleTranslationState } from "@/lib/translations";

export const revalidate = 0;

export default async function AdminArticlesPage() {
  const articles = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
    include: { translations: { select: { locale: true, updatedAt: true } } },
  });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Articles</h1>
        <Button as="a" href="/admin/new-article">
          New Article
        </Button>
      </div>

      <div className={styles.tableWrap}>
        {articles.length === 0 ? (
          <p className={styles.emptyState}>No articles yet. Create your first one.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Translations</th>
                <th>CTA</th>
                <th>Published</th>
                <th className={styles.actionsCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id}>
                  <td className={styles.titleCell}>
                    <Link href={`/articles/${article.slug}`} target="_blank">
                      {article.title}
                    </Link>
                  </td>
                  <td>
                    <TranslationChips
                      items={TRANSLATION_LOCALES.map((locale) => ({
                        locale,
                        state: articleTranslationState(
                          article,
                          article.translations.find((t) => t.locale === locale)
                        ),
                      }))}
                    />
                  </td>
                  <td>
                    <span className={`${styles.ctaBadge} ${article.ctaEnabled ? styles.ctaOn : styles.ctaOff}`}>
                      {article.ctaEnabled ? "CTA On" : "CTA Off"}
                    </span>
                  </td>
                  <td className={styles.dateCell}>
                    {new Date(article.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className={styles.actionsCell}>
                    <ArticleActions articleId={article.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
