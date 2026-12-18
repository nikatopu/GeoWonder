"use client";

import Link from "next/link";
import { useAppContext } from "@/lib/AppContext";
import React from "react";
import {
  faTiktok,
  faFacebook,
  faInstagram,
} from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import style from "./Footer.module.scss";
import { motion } from "framer-motion";
import ReviewCTA from "@/components/organisms/ReviewCTA";
import CookiePreferencesButton from "@/components/organisms/CookieBanner/CookiePreferencesButton";
import { LOCALES, LOCALE_INFO, localizePath } from "@/lib/i18n";
import { saveLocale, useI18n } from "@/lib/i18n/client";

/** Landing and itinerary pages — linked site-wide so they gather internal links from every page. */
const SITE_LINKS = [
  { href: "/tours", key: "tours" },
  { href: "/georgia-itinerary-5-days", key: "itinerary5" },
  { href: "/georgia-itinerary-7-days", key: "itinerary7" },
  { href: "/georgia-itinerary-10-days", key: "itinerary10" },
  { href: "/articles", key: "journal" },
  { href: "/gallery", key: "gallery" },
  { href: "/contact", key: "contact" },
] as const;

const SERVICE_LINKS = [
  { href: "/private-tour-guide-tbilisi", key: "guide" },
  { href: "/private-driver-georgia", key: "driver" },
  { href: "/tbilisi-airport-transfer", key: "transfer" },
  { href: "/day-trips-from-tbilisi", key: "dayTrips" },
  { href: "/tours-from-batumi", key: "batumi" },
  { href: "/tours-from-kutaisi", key: "kutaisi" },
  { href: "/georgia-wine-tours", key: "wine" },
] as const;

export default function Footer() {
  const { facebookUrl, instagramUrl, tiktokUrl } = useAppContext();
  const { locale, t } = useI18n();
  const ui = t.footer;

  return (
    <motion.footer
      className={style.footer}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      viewport={{ once: true }}
    >
      <div className={style.inner}>
        <div className={style.brand}>
          <Link href={localizePath("/", locale)} className={style.logoLink}>
            <span className={style.wordmark}>GeoWonder</span>
          </Link>
          <p className={style.tagline}>{ui.tagline}</p>
        </div>

        <nav className={style.links} aria-label={ui.siteNavLabel}>
          {SITE_LINKS.map((link) => (
            <Link key={link.href} href={localizePath(link.href, locale)}>
              {ui.links[link.key]}
            </Link>
          ))}
        </nav>

        <nav className={style.links} aria-label={ui.servicesNavLabel}>
          {SERVICE_LINKS.map((link) => (
            <Link key={link.href} href={localizePath(link.href, locale)}>
              {ui.links[link.key]}
            </Link>
          ))}
        </nav>

        <div className={style.socialColumn}>
          <div className={style.socials}>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <FontAwesomeIcon icon={faInstagram} />
            </a>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <FontAwesomeIcon icon={faFacebook} />
            </a>
            <a
              href={tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
            >
              <FontAwesomeIcon icon={faTiktok} />
            </a>
          </div>
        </div>
      </div>

      <div className={style.reviewSection}>
        <ReviewCTA variant="compact" label={ui.reviewCta} />
      </div>

      {/* Every language's homepage: plain links, so crawlers find each version. */}
      <nav className={style.languages} aria-label={ui.languagesLabel}>
        {LOCALES.map((target) => (
          <a
            key={target}
            href={localizePath("/", target)}
            hrefLang={target}
            lang={target}
            dir={LOCALE_INFO[target].dir}
            aria-current={target === locale ? "true" : undefined}
            onClick={() => saveLocale(target)}
          >
            {LOCALE_INFO[target].nativeName}
          </a>
        ))}
      </nav>

      <div className={style.bottom}>
        <span>
          © {new Date().getFullYear()} GeoWonder. {ui.rights}
        </span>
        <div className={style.legal}>
          <Link href={localizePath("/privacy", locale)}>{ui.privacy}</Link>
          <CookiePreferencesButton className={style.legalButton}>
            {ui.cookiePreferences}
          </CookiePreferencesButton>
        </div>
      </div>
    </motion.footer>
  );
}
