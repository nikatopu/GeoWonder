"use client";

import Image from "next/image";
import styles from "./AboutUsSection.module.scss";
import Title from "@/components/atoms/Title";
import Paragraph from "@/components/atoms/Paragraph";
import { motion } from "framer-motion";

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

export default function AboutUsSection() {
  const countYears = new Date().getFullYear() - 2013;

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
          alt="A beautiful Georgian landscape"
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
          <span className={styles.eyebrow}>Our Story</span>
          <Title level={2}>{countYears} Years of Unforgettable Journeys</Title>
          <Paragraph>
            Our travel agency is built on {countYears} years of experience and a
            passion for showing the beauty of Georgia. With a team of dedicated
            and professional staff, we take pride in creating unforgettable
            journeys tailored to your wishes. Our priority is your comfort,
            happiness, and the memories you take home.
          </Paragraph>
        </motion.div>

        <motion.div
          className={styles.stats}
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {[
            { value: `${countYears}+`, label: "Years Active" },
            { value: "500+", label: "Happy Travelers" },
            { value: "100%", label: "Customizable Tours" },
          ].map((stat) => (
            <motion.div key={stat.label} className={styles.stat} variants={statItem}>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </motion.div>
          ))}
        </motion.div>

        <a href="/tours" className={styles.softLink}>
          Curious how we build an itinerary? See our tours &#8594;
        </a>
      </div>
    </section>
  );
}
