"use client";

import Link from "next/link";
import React, { useState, useEffect } from "react";
import styles from "./Header.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"; // Make sure this is imported
import { faXmark, faPhone } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { useAppContext } from "@/lib/AppContext";
import { toDialableNumber, whatsappLink } from "@/lib/settings"; // Import the 'X' icon
import Image from "next/image";
import { motion } from "framer-motion";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/tours", label: "Tours" },
  { href: "/gallery", label: "Gallery" },
  { href: "/articles", label: "Articles" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const { contactPhone } = useAppContext();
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
        <Link href="/" className={styles.logo} onClick={closeMenu}>
          <Image
            src="/geowonder-text-only.png"
            alt="GeoWonder Logo"
            width={199}
            height={25.5}
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.desktopNav}>
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          {contactPhone && (
            <a
              href={`tel:${toDialableNumber(contactPhone)}`}
              className={styles.phoneLink}
            >
              <FontAwesomeIcon icon={faPhone} />
              {contactPhone}
            </a>
          )}
        </nav>

        {/* Burger Button for Mobile */}
        <button
          className={styles.burgerButton}
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          <div />
          <div />
          <div />
        </button>
      </motion.header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className={styles.mobileMenu}>
          {/* --- THIS IS THE NEW BUTTON --- */}
          <button
            className={styles.closeButton}
            onClick={closeMenu} // Reuses the existing closeMenu function
            aria-label="Close menu"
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
          </nav>

          {contactPhone && (
            <div className={styles.mobileMenuContact}>
              <a
                href={whatsappLink(
                  contactPhone,
                  "Hello! I'd like to ask about a tour in Georgia."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mobileWhatsapp}
                onClick={closeMenu}
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                Message us on WhatsApp
              </a>
              <a
                href={`tel:${toDialableNumber(contactPhone)}`}
                className={styles.mobileCall}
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
