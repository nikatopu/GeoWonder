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

const HeroSection = () => {
  const { contactPhone } = useAppContext();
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
        <h1 className={styles.eyebrow}>
          Private Tours &amp; Local Guides in Georgia
        </h1>
        <div className={styles.lineWrap}>
          <p className={`${styles.headlinePrimary} ${styles.rise}`}>
            Georgia is not a country
          </p>
        </div>
        <div className={styles.lineWrap}>
          <p
            className={`${styles.headlineSecondary} ${styles.rise} ${styles.riseLate}`}
          >
            you visit
          </p>
        </div>

        <motion.p variants={fadeUp} className={styles.tagline}>
          It&apos;s an experience you live.
        </motion.p>

        <motion.div variants={fadeUp} className={styles.ctaGroup}>
          <Button as="a" href="/tours" variant="primary">
            Begin Your Journey
          </Button>
          {contactPhone && (
            <a
              href={whatsappLink(
                contactPhone,
                "Hello! I'd like to ask about a tour in Georgia.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsappCta}
              data-track="home_hero"
            >
              <FontAwesomeIcon icon={faWhatsapp} />
              Message us on WhatsApp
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
        <span className={styles.scrollLabel}>Scroll</span>
      </motion.div>
    </section>
  );
};

export default HeroSection;
