"use client";

import Image from "next/image";
import styles from "./ExperiencesSection.module.scss";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import { motion } from "framer-motion";
import type { HomeMessages } from "@/lib/i18n/messages";

export default function ExperiencesSection({ t }: { t: HomeMessages["experiences"] }) {
  return (
    <section className={styles.section}>
      <div className={styles.backgroundImage}>
        <Image
          src="/background.jpg"
          alt={t.imageAlt}
          fill
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className={styles.overlay} />

      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        viewport={{ once: true }}
      >
        <span className={styles.eyebrow}>{t.eyebrow}</span>
        <div className={styles.accentLine} />
        <Title level={2} className={styles.mainTitle}>
          {t.title}
        </Title>
        <div className={styles.textColumns}>
          {t.paragraphs.map((paragraph) => (
            <Paragraph key={paragraph} className={styles.whiteText}>
              {paragraph}
            </Paragraph>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
