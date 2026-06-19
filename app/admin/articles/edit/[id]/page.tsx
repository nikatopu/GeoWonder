import { ArticleForm } from "@/components/organisms/ArticleForm";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import styles from "../../Articles.module.scss";

type EditArticlePageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const article = await prisma.article.findUnique({
    where: { id: (await params).id },
  });

  if (!article) notFound();

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Edit Article</h1>
      </div>
      <ArticleForm initialData={article} />
    </div>
  );
}
