"use client";

import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { useAppContext } from "@/lib/AppContext";
import { telLink, whatsappLink } from "@/lib/settings";
import { fmt, stripLocale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import styles from "./StickyContactBar.module.scss";

/** Routes where the bar is redundant (contact, in any language) or out of place (admin). */
export function isContactBarSuppressed(pathname: string): boolean {
  return (
    stripLocale(pathname) === "/contact" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login")
  );
}

/**
 * Persistent WhatsApp / call bar, mobile only.
 *
 * Most tour enquiries arrive from a phone, where the only route to contact was
 * previously a text link buried in the burger menu. This keeps the primary
 * action one thumb-tap away on every page.
 */
export default function StickyContactBar() {
  const { contactPhone } = useAppContext();
  const pathname = usePathname();
  const { t } = useI18n();
  const ui = t.contact;

  // Stays visible while the cookie banner is open — the banner lifts itself
  // above the bar, so a first-time visitor is never without a way to reach us.
  if (isContactBarSuppressed(pathname) || !contactPhone) return null;

  return (
    <>
      <div className={styles.spacer} aria-hidden="true" />
      <div className={styles.bar}>
        <a
          href={whatsappLink(contactPhone, ui.whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.action} ${styles.whatsapp}`}
          data-track="sticky_bar"
        >
          <FontAwesomeIcon icon={faWhatsapp} />
          <span>{ui.stickyWhatsapp}</span>
        </a>
        <a
          href={telLink(contactPhone)}
          className={`${styles.action} ${styles.call}`}
          data-track="sticky_bar"
          aria-label={fmt(ui.callAria, { phone: contactPhone })}
        >
          <FontAwesomeIcon icon={faPhone} />
          <span>{ui.stickyCall}</span>
        </a>
      </div>
    </>
  );
}
