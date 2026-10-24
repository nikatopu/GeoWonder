"use client";

import Image from "next/image";
import Link from "next/link";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./ArticleCard.module.scss";
import { motion } from "framer-motion";

/** What a card needs — kept small so the listing does not ship article bodies. */
export type ArticleSummary = {
  id: string;
  slug: string;
  title: string;
  createdAt: string;
  excerpt: string;
  image: { src: string; alt: string } | null;
};

type ArticleCardProps = {
  article: ArticleSummary;
  delay?: number;
};

const ArticleCard = ({ article, delay = 0 }: ArticleCardProps) => {
  const date = new Date(article.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    // Visible in the server HTML; the entrance only moves the card.
    <motion.div
      initial={{ y: 30 }}
      whileInView={{ y: 0 }}
      transition={{ duration: 0.25, delay }}
      viewport={{ once: true }}
    >
      <Link href={`/articles/${article.slug}`} className={styles.card}>
        {article.image && (
          <div className={styles.imageContainer}>
            <Image
              src={article.image.src}
              alt={article.image.alt || article.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              style={{ objectFit: "cover" }}
            />
          </div>
        )}
        <div className={styles.content}>
          <p className={styles.date}>{date}</p>
          <Title level={3} className={styles.title}>
            {article.title}
          </Title>
          <Paragraph className={styles.excerpt}>{article.excerpt}</Paragraph>
          <div className={styles.readMore}>Read Article</div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ArticleCard;
