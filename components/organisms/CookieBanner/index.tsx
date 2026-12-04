"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isContactBarSuppressed } from "@/components/organisms/StickyContactBar";
import { AnimatePresence, motion } from "framer-motion";
import { useConsent } from "@/lib/ConsentContext";
import { localeFromPath } from "@/lib/i18n";
import styles from "./CookieBanner.module.scss";

const COPY = {
  en: {
    label: "Cookie preferences",
    eyebrow: "Cookies",
    text: "We set analytics cookies only if you agree. Without them we just count anonymous page visits, with no cookies and nothing that identifies you.",
    link: "Read our cookie policy",
    decline: "Decline",
    turnOff: "Turn Off",
    accept: "Accept",
  },
  ru: {
    label: "Настройки cookie",
    eyebrow: "Cookie",
    text: "Cookie для аналитики мы ставим, только если вы согласны. Без них мы лишь анонимно считаем посещения — без cookie и без данных, по которым можно вас узнать.",
    link: "Политика cookie (на английском)",
    decline: "Отклонить",
    turnOff: "Отключить",
    accept: "Принять",
  },
};

export default function CookieBanner() {
  const { isBannerOpen, hasDecided, acceptAll, rejectAll } = useConsent();
  const pathname = usePathname();
  // On mobile the sticky WhatsApp/Call bar owns the bottom edge; sit above it.
  const liftAboveBar = !isContactBarSuppressed(pathname);
  const locale = localeFromPath(pathname);
  const copy = COPY[locale];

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
          lang={locale === "en" ? undefined : locale}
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
                <Link href="/privacy" className={styles.link}>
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
