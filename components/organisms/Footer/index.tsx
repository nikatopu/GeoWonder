"use client";

import Link from "next/link";
import Image from "next/image";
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
            <Image
              src="/geowonder-text-only.png"
              alt="GeoWonder"
              width={180}
              height={23}
            />
          </Link>
          <p className={style.tagline}>
            Unforgettable journeys through the heart of Georgia.
          </p>
        </div>

        <nav className={style.links}>
          {footerLinks.map((link) => (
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
