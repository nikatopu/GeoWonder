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

const footerLinks = [
  { href: "/tours", label: "Tours" },
  { href: "/gallery", label: "Gallery" },
  { href: "/articles", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

/** Landing pages — linked site-wide so they gather internal links from every page. */
const serviceLinks = [
  { href: "/private-tour-guide-tbilisi", label: "Private Guide in Tbilisi" },
  { href: "/private-driver-georgia", label: "Private Driver" },
  { href: "/tbilisi-airport-transfer", label: "Airport Transfers" },
  { href: "/day-trips-from-tbilisi", label: "Day Trips from Tbilisi" },
  { href: "/tours-from-batumi", label: "Tours from Batumi" },
  { href: "/tours-from-kutaisi", label: "Tours from Kutaisi" },
  { href: "/georgia-wine-tours", label: "Wine Tours" },
];

export default function Footer() {
  const { facebookUrl, instagramUrl, tiktokUrl } = useAppContext();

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
          <Link href="/" className={style.logoLink}>
            <span className={style.wordmark}>GeoWonder</span>
          </Link>
          <p className={style.tagline}>
            Private, fully customizable tours across Georgia — with guides in
            English, Russian and Georgian. We answer on WhatsApp 24/7.
          </p>
        </div>

        <nav className={style.links} aria-label="Site">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <nav className={style.links} aria-label="Services">
          {serviceLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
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
        <ReviewCTA variant="compact" />
      </div>

      <div className={style.bottom}>
        <span>© {new Date().getFullYear()} GeoWonder. All rights reserved.</span>
        <div className={style.legal}>
          <Link href="/privacy">Privacy &amp; Cookies</Link>
          <CookiePreferencesButton className={style.legalButton}>
            Cookie Preferences
          </CookiePreferencesButton>
        </div>
      </div>
    </motion.footer>
  );
}
