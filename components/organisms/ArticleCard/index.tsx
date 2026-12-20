"use client";

import Image from "next/image";
import Link from "next/link";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./ArticleCard.module.scss";
import { useI18n } from "@/lib/i18n/client";
import { motion } from "framer-motion";

/** What a card needs — kept small so the listing does not ship article bodies. */
export type ArticleSummary = {
  id: string;
  slug: string;
  href: string;
  title: string;
  createdAt: string;
  /** createdAt as text in the page's language, made on the server (see formatDate). */
  dateLabel: string;
  excerpt: string;
  image: { src: string; alt: string } | null;
  /** No translation in the page's language: the card links to the English article. */
  inEnglish: boolean;
};

type ArticleCardProps = {
  article: ArticleSummary;
  delay?: number;
};

const ArticleCard = ({ article, delay = 0 }: ArticleCardProps) => {
  const { t } = useI18n();
  const lang = article.inEnglish ? "en" : undefined;
  const badge = article.inEnglish && (
    <span
      className={`${styles.languageBadge} ${article.image ? "" : styles.inlineBadge}`}
      title={t.cards.inEnglishTitle}
    >
      {t.cards.inEnglish}
    </span>
  );

  return (
    // Visible in the server HTML; the entrance only moves the card.
    <motion.div
      initial={{ y: 30 }}
      whileInView={{ y: 0 }}
      transition={{ duration: 0.25, delay }}
      viewport={{ once: true }}
    >
      <Link href={article.href} className={styles.card} hrefLang={lang}>
        {article.image && (
          <div className={styles.imageContainer}>
            <Image
              src={article.image.src}
              alt={article.image.alt || article.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              style={{ objectFit: "cover" }}
            />
            {badge}
          </div>
        )}
        <div className={styles.content}>
          {!article.image && badge}
          <p className={styles.date}>
            <time dateTime={article.createdAt}>{article.dateLabel}</time>
          </p>
          <Title level={3} className={styles.title} lang={lang}>
            {article.title}
          </Title>
          <Paragraph className={styles.excerpt} lang={lang}>
            {article.excerpt}
          </Paragraph>
          <div className={styles.readMore}>{t.cards.readArticle}</div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ArticleCard;
