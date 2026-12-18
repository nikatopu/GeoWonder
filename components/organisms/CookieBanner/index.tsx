"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isContactBarSuppressed } from "@/components/organisms/StickyContactBar";
import { AnimatePresence, motion } from "framer-motion";
import { useConsent } from "@/lib/ConsentContext";
import { localizePath } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import styles from "./CookieBanner.module.scss";

export default function CookieBanner() {
  const { isBannerOpen, hasDecided, acceptAll, rejectAll } = useConsent();
  const pathname = usePathname();
  // On mobile the sticky WhatsApp/Call bar owns the bottom edge; sit above it.
  const liftAboveBar = !isContactBarSuppressed(pathname);
  const { locale, t } = useI18n();
  const copy = t.cookieBanner;

  return (
    <AnimatePresence>
      {isBannerOpen && (
        <motion.div
          className={`${styles.banner} ${
            liftAboveBar ? styles.aboveContactBar : ""
          }`}
          role="dialog"
          aria-live="polite"
          aria-label={copy.label}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={styles.inner}>
            <div className={styles.copy}>
              <span className={styles.eyebrow}>{copy.eyebrow}</span>
              <p className={styles.text}>
                {copy.text}{" "}
                <Link href={localizePath("/privacy", locale)} className={styles.link}>
                  {copy.link}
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
                {hasDecided ? copy.turnOff : copy.decline}
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className={`${styles.button} ${styles.accept}`}
              >
                {copy.accept}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
