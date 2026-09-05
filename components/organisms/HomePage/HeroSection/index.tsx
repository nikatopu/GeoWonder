"use client";

import React, { useEffect, useState } from "react";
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

const lineReveal = {
  hidden: { y: "110%", opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 1.0,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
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
          poster="/placeholder.jpg"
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
            you visit
          </motion.h1>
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
