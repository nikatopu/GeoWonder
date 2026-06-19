"use client";

import Image from "next/image";
import styles from "./ExperiencesSection.module.scss";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import { motion } from "framer-motion";

export default function ExperiencesSection() {
  return (
    <section className={styles.section}>
      <div className={styles.backgroundImage}>
        <Image
          src="/background.jpg"
          alt="Dramatic Georgian landscape"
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
        <span className={styles.eyebrow}>Explore Georgia</span>
        <div className={styles.accentLine} />
        <Title level={2} className={styles.mainTitle}>
          Immerse Yourself in the Best of Georgia
        </Title>
        <div className={styles.textColumns}>
          <Paragraph className={styles.whiteText}>
            From majestic mountains, waterfalls, and lakes to hiking trails, ski
            resorts, and the Black Sea coast. Adventure lovers can enjoy
            ziplining, paragliding, rafting, quad biking, horse riding, and boat
            trips.
          </Paragraph>
          <Paragraph className={styles.whiteText}>
            For culture and leisure, we offer sightseeing tours of iconic
            landmarks, traditional performances, and gastronomic tours to taste
            authentic Georgian dishes. Of course, you&apos;ll also enjoy tastings of
            world-famous wines.
          </Paragraph>
        </div>
      </motion.div>
    </section>
  );
}
