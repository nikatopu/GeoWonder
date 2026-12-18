"use client";

import Link from "next/link";
import React, { useState, useEffect } from "react";
import styles from "./Header.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"; // Make sure this is imported
import { faXmark, faPhone } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { useAppContext } from "@/lib/AppContext";
import { telLink, whatsappLink } from "@/lib/settings";
import { motion } from "framer-motion";
import { localizePath } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import LanguageSwitcher from "@/components/organisms/LanguageSwitcher";

export default function Header() {
  const { contactPhone } = useAppContext();
  const { locale, t } = useI18n();
  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/tours", label: t.nav.tours },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/articles", label: t.nav.articles },
    { href: "/contact", label: t.nav.contact },
  ].map((link) => ({ ...link, href: localizePath(link.href, locale) }));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolledUp, setScrolledUp] = useState(true);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < lastScrollY) {
        setScrolledUp(true); // scrolling up
      } else {
        setScrolledUp(false); // scrolling down
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isMenuOpen]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      <motion.header
        className={styles.header}
        style={{ top: scrolledUp ? "0" : "-100px" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <Link href={localizePath("/", locale)} className={styles.logo} onClick={closeMenu}>
          <span className={styles.wordmark}>GeoWonder</span>
        </Link>

        <div className={styles.end}>
          {/* Desktop Navigation */}
          <nav className={styles.desktopNav} aria-label={t.nav.label}>
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
            {contactPhone && (
              <>
                <a
                  href={telLink(contactPhone)}
                  className={styles.phoneLink}
                  data-track="header_desktop"
                >
                  <FontAwesomeIcon icon={faPhone} />
                  {contactPhone}
                </a>
                <a
                  href={whatsappLink(contactPhone, t.contact.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.whatsappLink}
                  data-track="header_desktop"
                >
                  <FontAwesomeIcon icon={faWhatsapp} />
                  {t.header.whatsapp}
                </a>
              </>
            )}
          </nav>

          {/* On every screen size: tourists look for the language first. */}
          <LanguageSwitcher />

          {/* Burger Button for Mobile */}
          <button
            className={styles.burgerButton}
            onClick={toggleMenu}
            aria-label={t.header.menuToggle}
            aria-expanded={isMenuOpen}
          >
            <div />
            <div />
            <div />
          </button>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className={styles.mobileMenu}>
          <button
            className={styles.closeButton}
            onClick={closeMenu} // Reuses the existing closeMenu function
            aria-label={t.header.menuClose}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>

          <nav className={styles.mobileNav}>
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={closeMenu}>
                {link.label}
              </Link>
            ))}
          </nav>

          {contactPhone && (
            <div className={styles.mobileMenuContact}>
              <a
                href={whatsappLink(contactPhone, t.contact.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mobileWhatsapp}
                data-track="header_mobile_menu"
                onClick={closeMenu}
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                {t.header.mobileWhatsappCta}
              </a>
              <a
                href={telLink(contactPhone)}
                className={styles.mobileCall}
                data-track="header_mobile_menu"
                onClick={closeMenu}
              >
                <FontAwesomeIcon icon={faPhone} />
                {contactPhone}
              </a>
            </div>
          )}

          <LanguageSwitcher variant="menu" onNavigate={closeMenu} />
        </div>
      )}
    </>
  );
}
