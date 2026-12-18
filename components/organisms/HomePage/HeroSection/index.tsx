"use client";

import React, { useEffect, useState } from "react";
import { preload } from "react-dom";
import styles from "./HeroSection.module.scss";
import Button from "@/components/atoms/Button";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { useAppContext } from "@/lib/AppContext";
import { whatsappLink } from "@/lib/settings";
import { localizePath, type Locale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import type { HomeMessages } from "@/lib/i18n/messages";

/**
 * A `media` attribute on <source> is only honoured inside <picture>. Inside
 * <video> every browser ignores it and simply takes the first playable source,
 * so the breakpoint has to be resolved in JS or mobile ends up downloading the
 * full-size file anyway.
 */
const HERO_VIDEO_DESKTOP = "/videos/georgia-hero.mp4";
/** Painted before the video starts — usually the page's LCP, so it is preloaded. */
const HERO_POSTER = "/hero-poster.webp";
const HERO_VIDEO_MOBILE = "/videos/georgia-hero-lower.mp4";
const DESKTOP_QUERY = "(min-width: 768px)";

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.5,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  },
};

const HeroSection = ({ t, locale }: { t: HomeMessages["hero"]; locale: Locale }) => {
  const { contactPhone } = useAppContext();
  const { t: common } = useI18n();
  preload(HERO_POSTER, { as: "image", fetchPriority: "high" });
  // Null until mounted, so the server never commits to the wrong file and no
  // video bytes are requested before we know which one to ask for.
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  useEffect(() => {
    const isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
    setVideoSrc(isDesktop ? HERO_VIDEO_DESKTOP : HERO_VIDEO_MOBILE);
    // Chosen once on mount: swapping the file on resize would restart the loop
    // and re-download a video the visitor is already watching.
  }, []);

  return (
    <section className={styles.hero}>
      <div className={styles.videoContainer}>
        <video
          // Remounts once the breakpoint is known, which starts the download.
          key={videoSrc ?? "pending"}
          src={videoSrc ?? undefined}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          poster={HERO_POSTER}
          className={styles.backgroundVideo}
        />
      </div>
      <div className={styles.overlay} />

      <motion.div
        className={styles.content}
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/*
          The headline is visible in the server HTML: it is the largest thing
          on screen, so hiding it until hydration would hold back LCP. It
          rises in with a CSS animation (transform only) instead.
        */}
        <h1 className={styles.eyebrow}>{t.heading}</h1>
        <div className={styles.lineWrap}>
          <p className={`${styles.headlinePrimary} ${styles.rise}`}>
            {t.lineOne}
          </p>
        </div>
        <div className={styles.lineWrap}>
          <p
            className={`${styles.headlineSecondary} ${styles.rise} ${styles.riseLate}`}
          >
            {t.lineTwo}
          </p>
        </div>

        <motion.p variants={fadeUp} className={styles.tagline}>
          {t.tagline}
        </motion.p>

        <motion.div variants={fadeUp} className={styles.ctaGroup}>
          <Button as="a" href={localizePath("/tours", locale)} variant="primary">
            {t.primaryCta}
          </Button>
          {contactPhone && (
            <a
              href={whatsappLink(contactPhone, common.contact.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsappCta}
              data-track="home_hero"
            >
              <FontAwesomeIcon icon={faWhatsapp} />
              {t.whatsappCta}
            </a>
          )}
        </motion.div>
      </motion.div>

      <motion.div
        className={styles.scrollIndicator}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1.2 }}
      >
        <div className={styles.scrollLine} />
        <span className={styles.scrollLabel}>{t.scroll}</span>
      </motion.div>
    </section>
  );
};

export default HeroSection;
