"use client";

import Image from "next/image";
import Link from "next/link";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./TourCard.module.scss";
import type { Tour } from "@prisma/client";
import { tourHref } from "@/lib/tours";
import { motion } from "framer-motion";

type TourCardProps = {
  tour: Pick<
    Tour,
    "id" | "slug" | "title" | "shortDescription" | "featureImageUrl"
  >;
  delay?: number;
};

/**
 * Links to the tour's own page rather than opening a modal, so each tour is a
 * real URL that can be shared, indexed and landed on from search.
 */
const TourCard = ({ tour, delay = 0 }: TourCardProps) => {
  return (
    // Visible in the server HTML; the entrance only moves the card.
    <motion.div
      className={styles.cardWrapper}
      initial={{ y: 30 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.25, delay }}
      viewport={{ once: true }}
    >
      <Link href={tourHref(tour)} className={styles.card}>
        <div className={styles.imageContainer}>
          <Image
            src={tour.featureImageUrl}
            alt={tour.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            style={{ objectFit: "cover" }}
          />
        </div>
        <div className={styles.content}>
          <Heading level={3}>{tour.title}</Heading>
          <Paragraph>{tour.shortDescription}</Paragraph>
          <span className={styles.readMore}>Explore This Tour</span>
        </div>
      </Link>
    </motion.div>
  );
};

export default TourCard;
