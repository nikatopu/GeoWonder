"use client";

import React from "react";
import styles from "./HeroSection.module.scss";
import Button from "@/components/atoms/Button";
import { motion } from "framer-motion";

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.5,
    },
  },
};

const lineReveal = {
  hidden: { y: "110%", opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: { duration: 1.0, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

const HeroSection = () => {
  return (
    <section className={styles.hero}>
      <div className={styles.videoContainer}>
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          poster="/placeholder.jpg"
          className={styles.backgroundVideo}
        >
          <source src="/videos/georgia-hero.mp4" type="video/mp4" />
        </video>
      </div>
      <div className={styles.overlay} />

      <motion.div
        className={styles.content}
        variants={container}
        initial="hidden"
        animate="show"
      >
        <div className={styles.lineWrap}>
          <motion.span variants={lineReveal} className={styles.eyebrow}>
            GeoWonder &middot; Georgia
          </motion.span>
        </div>

        <div className={styles.lineWrap}>
          <motion.h1 variants={lineReveal} className={styles.headlinePrimary}>
            Georgia is not a country
          </motion.h1>
        </div>
        <div className={styles.lineWrap}>
          <motion.h1 variants={lineReveal} className={styles.headlineSecondary}>
            you visit.
          </motion.h1>
        </div>

        <motion.p variants={fadeUp} className={styles.tagline}>
          It&apos;s an experience you live.
        </motion.p>

        <motion.div variants={fadeUp}>
          <Button as="a" href="/tours" variant="primary">
            Begin Your Journey
          </Button>
        </motion.div>
      </motion.div>

      <motion.div
        className={styles.scrollIndicator}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1.2 }}
      >
        <div className={styles.scrollLine} />
        <span className={styles.scrollLabel}>Scroll</span>
      </motion.div>
    </section>
  );
};

export default HeroSection;
