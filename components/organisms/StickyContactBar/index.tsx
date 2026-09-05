"use client";

import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { useAppContext } from "@/lib/AppContext";
import { useConsent } from "@/lib/ConsentContext";
import { toDialableNumber, whatsappLink } from "@/lib/settings";
import styles from "./StickyContactBar.module.scss";

const OPENING_MESSAGE =
  "Hello! I'd like to ask about a tour in Georgia.";

/**
 * Persistent WhatsApp / call bar, mobile only.
 *
 * Most tour enquiries arrive from a phone, where the only route to contact was
 * previously a text link buried in the burger menu. This keeps the primary
 * action one thumb-tap away on every page.
 */
export default function StickyContactBar() {
  const { contactPhone } = useAppContext();
  const { isBannerOpen } = useConsent();
  const pathname = usePathname();

  // Redundant where contacting us is already the whole page, and never over admin.
  const isSuppressedRoute =
    pathname === "/contact" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login");

  // The cookie banner occupies the same corner of the screen.
  if (isSuppressedRoute || isBannerOpen || !contactPhone) return null;

  return (
    <>
      <div className={styles.spacer} aria-hidden="true" />
      <div className={styles.bar}>
        <a
          href={whatsappLink(contactPhone, OPENING_MESSAGE)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.action} ${styles.whatsapp}`}
        >
          <FontAwesomeIcon icon={faWhatsapp} />
          <span>WhatsApp Us</span>
        </a>
        <a
          href={`tel:${toDialableNumber(contactPhone)}`}
          className={`${styles.action} ${styles.call}`}
          aria-label={`Call GeoWonder on ${contactPhone}`}
        >
          <FontAwesomeIcon icon={faPhone} />
          <span>Call</span>
        </a>
      </div>
    </>
  );
}
