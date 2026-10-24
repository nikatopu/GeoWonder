"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isContactBarSuppressed } from "@/components/organisms/StickyContactBar";
import { AnimatePresence, motion } from "framer-motion";
import { useConsent } from "@/lib/ConsentContext";
import styles from "./CookieBanner.module.scss";

export default function CookieBanner() {
  const { isBannerOpen, hasDecided, acceptAll, rejectAll } = useConsent();
  const pathname = usePathname();
  // On mobile the sticky WhatsApp/Call bar owns the bottom edge; sit above it.
  const liftAboveBar = !isContactBarSuppressed(pathname);

  return (
    <AnimatePresence>
      {isBannerOpen && (
        <motion.div
          className={`${styles.banner} ${
            liftAboveBar ? styles.aboveContactBar : ""
          }`}
          role="dialog"
          aria-live="polite"
          aria-label="Cookie preferences"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={styles.inner}>
            <div className={styles.copy}>
              <span className={styles.eyebrow}>Cookies</span>
              <p className={styles.text}>
                We use cookies only to understand how visitors use our site, so
                we can make it better. Nothing is stored or measured unless you
                agree.{" "}
                <Link href="/privacy" className={styles.link}>
                  Read our cookie policy
                </Link>
                .
              </p>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                onClick={rejectAll}
                className={`${styles.button} ${styles.decline}`}
              >
                {hasDecided ? "Turn Off" : "Decline"}
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className={`${styles.button} ${styles.accept}`}
              >
                Accept
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
