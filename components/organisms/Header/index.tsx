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
import { usePathname } from "next/navigation";
import { UI, localeFromPath, switchLanguageHref } from "@/lib/i18n";

export default function Header() {
  const { contactPhone } = useAppContext();
  const pathname = usePathname();
  const locale = localeFromPath(pathname);
  const ui = UI[locale];
  const navLinks = ui.nav;
  const languageHref = switchLanguageHref(pathname);
  const lang = locale === "en" ? undefined : locale;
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
        lang={lang}
        style={{ top: scrolledUp ? "0" : "-100px" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <Link href={ui.home} className={styles.logo} onClick={closeMenu}>
          <span className={styles.wordmark}>GeoWonder</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.desktopNav}>
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          <a
            href={languageHref}
            hrefLang={ui.switchLang}
            lang={ui.switchLang}
            title={ui.switchTitle}
            className={styles.languageLink}
          >
            {ui.switchLabel}
          </a>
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
                href={whatsappLink(contactPhone, ui.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappLink}
                data-track="header_desktop"
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                WhatsApp
              </a>
            </>
          )}
        </nav>

        {/* Burger Button for Mobile */}
        <button
          className={styles.burgerButton}
          onClick={toggleMenu}
          aria-label={ui.menuToggle}
        >
          <div />
          <div />
          <div />
        </button>
      </motion.header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className={styles.mobileMenu} lang={lang}>
          {/* --- THIS IS THE NEW BUTTON --- */}
          <button
            className={styles.closeButton}
            onClick={closeMenu} // Reuses the existing closeMenu function
            aria-label={ui.menuClose}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
          {/* ----------------------------- */}

          <nav className={styles.mobileNav}>
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={closeMenu}>
                {link.label}
              </Link>
            ))}
            <a
              href={languageHref}
              hrefLang={ui.switchLang}
              lang={ui.switchLang}
              onClick={closeMenu}
            >
              {ui.switchTitle}
            </a>
          </nav>

          {contactPhone && (
            <div className={styles.mobileMenuContact}>
              <a
                href={whatsappLink(contactPhone, ui.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mobileWhatsapp}
                data-track="header_mobile_menu"
                onClick={closeMenu}
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                {ui.mobileWhatsappCta}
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
        </div>
      )}
    </>
  );
}
