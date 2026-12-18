"use client";

import Image from "next/image";
import Link from "next/link";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./TourCard.module.scss";
import type { TourCardData } from "@/lib/tours";
import { useI18n } from "@/lib/i18n/client";
import { motion } from "framer-motion";

type TourCardProps = {
  tour: TourCardData;
  delay?: number;
};

/**
 * Links to the tour's own page rather than opening a modal, so each tour is a
 * real URL that can be shared, indexed and landed on from search. A tour not
 * yet translated into the page's language shows its English text, says so,
 * and links to the English page.
 */
const TourCard = ({ tour, delay = 0 }: TourCardProps) => {
  const { t } = useI18n();
  const lang = tour.inEnglish ? "en" : undefined;

  return (
    // Visible in the server HTML; the entrance only moves the card.
    <motion.div
      className={styles.cardWrapper}
      initial={{ y: 30 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.25, delay }}
      viewport={{ once: true }}
    >
      <Link href={tour.href} className={styles.card} hrefLang={lang}>
        <div className={styles.imageContainer}>
          <Image
            src={tour.featureImageUrl}
            alt={tour.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            style={{ objectFit: "cover" }}
          />
          {tour.inEnglish && (
            <span className={styles.languageBadge} title={t.cards.inEnglishTitle}>
              {t.cards.inEnglish}
            </span>
          )}
        </div>
        <div className={styles.content}>
          <Heading level={3} lang={lang}>
            {tour.title}
          </Heading>
          <Paragraph lang={lang}>{tour.shortDescription}</Paragraph>
          <span className={styles.readMore}>{t.cards.exploreTour}</span>
        </div>
      </Link>
    </motion.div>
  );
};

export default TourCard;
