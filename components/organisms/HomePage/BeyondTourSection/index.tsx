"use client";

import styles from "./BeyondTourSection.module.scss";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import { motion } from "framer-motion";
import type { HomeMessages } from "@/lib/i18n/messages";

export default function BeyondTourSection({ t }: { t: HomeMessages["beyond"] }) {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <motion.div
          className={styles.labelCol}
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
        >
          {t.sideLabel.map((word) => (
            <span key={word} className={styles.sideLabel}>
              {word}
            </span>
          ))}
          <span className={styles.sideLabelAccent}>{t.sideLabelAccent}</span>
        </motion.div>

        <div className={styles.divider} />

        <motion.div
          className={styles.textCol}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          viewport={{ once: true }}
        >
          <span className={styles.eyebrow}>{t.eyebrow}</span>
          <Heading level={2}>{t.title}</Heading>
          <Paragraph>{t.text}</Paragraph>
        </motion.div>
      </div>
    </section>
  );
}
