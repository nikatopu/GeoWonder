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
import { usePathname } from "next/navigation";
import { UI, localeFromPath, switchLanguageHref } from "@/lib/i18n";

type FooterLink = { href: string; label: string; hrefLang?: string };

/** Landing and itinerary pages — linked site-wide so they gather internal links from every page. */
const footerLinks: Record<"en" | "ru", { site: FooterLink[]; services: FooterLink[] }> = {
  en: {
    site: [
      { href: "/tours", label: "Tours" },
      { href: "/georgia-itinerary-5-days", label: "Georgia in 5 Days" },
      { href: "/georgia-itinerary-7-days", label: "Georgia in 7 Days" },
      { href: "/georgia-itinerary-10-days", label: "Georgia in 10 Days" },
      { href: "/articles", label: "Journal" },
      { href: "/gallery", label: "Gallery" },
      { href: "/contact", label: "Contact" },
    ],
    services: [
      { href: "/private-tour-guide-tbilisi", label: "Private Guide in Tbilisi" },
      { href: "/private-driver-georgia", label: "Private Driver" },
      { href: "/tbilisi-airport-transfer", label: "Airport Transfers" },
      { href: "/day-trips-from-tbilisi", label: "Day Trips from Tbilisi" },
      { href: "/tours-from-batumi", label: "Tours from Batumi" },
      { href: "/tours-from-kutaisi", label: "Tours from Kutaisi" },
      { href: "/georgia-wine-tours", label: "Wine Tours" },
      { href: "/ru", label: "На русском", hrefLang: "ru" },
    ],
  },
  ru: {
    site: [
      { href: "/ru", label: "Туры по Грузии" },
      { href: "/tours", label: "Все туры (англ.)", hrefLang: "en" },
      { href: "/contact", label: "Контакты (англ.)", hrefLang: "en" },
    ],
    services: [
      { href: "/ru/gid-v-tbilisi", label: "Гид в Тбилиси" },
      { href: "/ru/voditel-v-gruzii", label: "Водитель в Грузии" },
      { href: "/ru/transfer-aeroport-tbilisi", label: "Трансфер из аэропорта" },
      { href: "/ru/ekskursii-iz-tbilisi", label: "Экскурсии из Тбилиси" },
    ],
  },
};

export default function Footer() {
  const { facebookUrl, instagramUrl, tiktokUrl } = useAppContext();
  const pathname = usePathname();
  const locale = localeFromPath(pathname);
  const ui = UI[locale];
  const links = footerLinks[locale];

  return (
    <motion.footer
      className={style.footer}
      lang={locale === "en" ? undefined : locale}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      viewport={{ once: true }}
    >
      <div className={style.inner}>
        <div className={style.brand}>
          <Link href={ui.home} className={style.logoLink}>
            <span className={style.wordmark}>GeoWonder</span>
          </Link>
          <p className={style.tagline}>{ui.footerTagline}</p>
        </div>

        <nav className={style.links} aria-label="Site">
          {links.site.map((link) => (
            <Link key={link.href} href={link.href} hrefLang={link.hrefLang}>
              {link.label}
            </Link>
          ))}
        </nav>

        <nav className={style.links} aria-label="Services">
          {links.services.map((link) => (
            <Link key={link.href} href={link.href} hrefLang={link.hrefLang}>
              {link.label}
            </Link>
          ))}
          {locale === "ru" && (
            <Link href={switchLanguageHref(pathname)} hrefLang="en" lang="en">
              English version
            </Link>
          )}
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

      <div className={style.bottom}>
        <span>
          © {new Date().getFullYear()} GeoWonder. {ui.rights}
        </span>
        <div className={style.legal}>
          <Link href="/privacy">{ui.privacy}</Link>
          <CookiePreferencesButton className={style.legalButton}>
            {ui.cookiePreferences}
          </CookiePreferencesButton>
        </div>
      </div>
    </motion.footer>
  );
}
