"use client";

import styles from "./BeyondTourSection.module.scss";
import Heading from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import { motion } from "framer-motion";

export default function BeyondTourSection() {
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
          <span className={styles.sideLabel}>More</span>
          <span className={styles.sideLabel}>Than</span>
          <span className={styles.sideLabelAccent}>a Tour</span>
        </motion.div>

        <div className={styles.divider} />

        <motion.div
          className={styles.textCol}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          viewport={{ once: true }}
        >
          <span className={styles.eyebrow}>Beyond Tourism</span>
          <Heading level={2}>Personalized from Start to Finish</Heading>
          <Paragraph>
            If desired, we can arrange medical tourism services, including
            dentistry and hair transplantation at trusted clinics. Whatever your
            wishes, we carefully consider every detail to ensure your perfect
            vacation.
          </Paragraph>
        </motion.div>
      </div>
    </section>
  );
}
