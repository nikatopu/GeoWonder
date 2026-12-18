"use client";

import Image from "next/image";
import styles from "./AboutUsSection.module.scss";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import { motion } from "framer-motion";
import { localizePath, plural, type Locale } from "@/lib/i18n";
import type { HomeMessages } from "@/lib/i18n/messages";

const staggerContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const statItem = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

export default function AboutUsSection({
  t,
  locale,
}: {
  t: HomeMessages["about"];
  locale: Locale;
}) {
  const countYears = new Date().getFullYear() - 2013;
  const years = { years: countYears };

  return (
    <section className={styles.section}>
      <motion.div
        className={styles.imageContainer}
        initial={{ opacity: 0, scale: 1.05 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        viewport={{ once: true }}
      >
        <Image
          src="/background.jpg"
          alt={t.imageAlt}
          fill
          sizes="50vw"
          style={{ objectFit: "cover" }}
        />
      </motion.div>

      <div className={styles.content}>
        <span className={styles.decorativeYear} aria-hidden="true">
          {countYears}
        </span>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
        >
          <span className={styles.eyebrow}>{t.eyebrow}</span>
          <Title level={2}>{plural(locale, countYears, t.titlePlural, years)}</Title>
          <Paragraph>{plural(locale, countYears, t.textPlural, years)}</Paragraph>
        </motion.div>

        <motion.div
          className={styles.stats}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {[
            { value: `${countYears}+`, label: t.stats.years },
            { value: "500+", label: t.stats.travelers },
            { value: "100%", label: t.stats.customizable },
          ].map((stat) => (
            <motion.div key={stat.label} className={styles.stat} variants={statItem}>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </motion.div>
          ))}
        </motion.div>

        <a href={localizePath("/tours", locale)} className={styles.softLink}>
          {t.softLink} <span className={styles.arrow} aria-hidden="true">&#8594;</span>
        </a>
      </div>
    </section>
  );
}
