import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import ArticleCard from "@/components/organisms/ArticleCard";
import styles from "./Articles.module.scss";
import { AnimatePresence } from "framer-motion";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Articles and guides about traveling in Georgia, from local culture to hidden gems.",
  alternates: {
    canonical: "https://www.geowonder.tours/articles",
  },
};
export const revalidate = 300; // refresh every 5 minutes instead of an hour

export default async function ArticlesPage() {
  const articles = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>GeoWonder</span>
        <Title level={1} className={styles.title}>
          GeoWonder Journal
        </Title>
        <Paragraph className={styles.intro}>
          Tips, stories, and guides to help you plan your Georgian adventure,
          written by our local experts.
        </Paragraph>
        <div className={styles.accentLine} />
      </div>

      {articles.length === 0 && (
        <Paragraph className={styles.noArticles}>No articles found.</Paragraph>
      )}

      <div className={styles.grid}>
        {articles &&
          articles.length > 0 &&
          articles.map((article, index) => (
            <ArticleCard
              key={article.id}
              article={article}
              delay={index * 0.15}
            />
          ))}
      </div>
    </div>
  );
}
