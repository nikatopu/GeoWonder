"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleInfo, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useI18n } from "@/lib/i18n/client";
import { LANGUAGE_NOTICE_KEY } from "./script";
import styles from "./LanguageNotice.module.scss";

/**
 * Shown at the top of pages in languages our guides do not speak (German,
 * Arabic): tours run in English, Russian or Georgian. It is in the server
 * HTML, and once closed an inline script hides it before paint on later
 * visits, so it never shifts the page.
 */
export default function LanguageNotice() {
  const { t } = useI18n();
  const [closed, setClosed] = useState(false);

  if (closed) return null;

  const close = () => {
    try {
      window.localStorage.setItem(LANGUAGE_NOTICE_KEY, "closed");
    } catch {
      // Storage blocked: it closes for this page view only.
    }
    setClosed(true);
  };

  return (
    <div className={styles.notice} data-language-notice role="note">
      <FontAwesomeIcon icon={faCircleInfo} className={styles.icon} />
      <p className={styles.text}>{t.languageNotice.text}</p>
      <button
        type="button"
        className={styles.close}
        onClick={close}
        aria-label={t.languageNotice.dismiss}
      >
        <FontAwesomeIcon icon={faXmark} />
      </button>
    </div>
  );
}
