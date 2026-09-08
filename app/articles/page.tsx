import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import ArticlesView from "./ArticlesView";
import styles from "./Articles.module.scss";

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

      <ArticlesView articles={articles} />
    </div>
  );
}
