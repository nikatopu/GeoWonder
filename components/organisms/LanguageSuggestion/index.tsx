"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGlobe, faXmark } from "@fortawesome/free-solid-svg-icons";
import { LOCALE_INFO, localeFromLanguageList, type Locale } from "@/lib/i18n";
import { saveLocale, savedLocale, useI18n } from "@/lib/i18n/client";
import { useLanguageLinks } from "@/components/organisms/LanguageSwitcher";
import styles from "./LanguageSuggestion.module.scss";

type Suggestion = { suggestion: string; suggestionAction: string; suggestionDismiss: string };

const DISMISSED_KEY = "geowonder-language-suggestion-dismissed";
const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview/i;

/**
 * Offers the visitor's own language when they land on a page in another one,
 * e.g. from a shared link or a search result. Search engines advise against
 * redirecting such visits, so deep pages only suggest; the homepage alone
 * redirects (see middleware.ts).
 *
 * "Their language" is the one they chose before, or else their browser's.
 * The offer is written in that language. "No thanks" saves the page's
 * language as their choice; × only hides it for the rest of the visit.
 */
export default function LanguageSuggestion({
  suggestions,
}: {
  suggestions: Record<Locale, Suggestion>;
}) {
  const { locale } = useI18n();
  const links = useLanguageLinks();
  const [target, setTarget] = useState<Locale | null>(null);

  useEffect(() => {
    let next: Locale | null = null;
    try {
      const dismissed = window.sessionStorage.getItem(DISMISSED_KEY);
      if (!dismissed && !BOT.test(navigator.userAgent)) {
        const preferred =
          savedLocale() ??
          localeFromLanguageList(navigator.languages?.length ? navigator.languages : [navigator.language]);
        const link = links.find((l) => l.locale === preferred);
        if (preferred && preferred !== locale && link?.available) next = preferred;
      }
    } catch {
      // Storage blocked: offer nothing rather than nag on every page.
    }
    setTarget(next);
  }, [links, locale]);

  if (!target) return null;
  const copy = suggestions[target];
  const href = links.find((l) => l.locale === target)?.href ?? "/";

  /** ×: not now. Hidden for the rest of this visit. */
  const dismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Ignore: it simply reappears on the next page.
    }
    setTarget(null);
  };

  /** "No thanks": the visitor chose the language they are reading in. */
  const stay = () => {
    saveLocale(locale);
    dismiss();
  };

  return (
    <aside
      className={styles.card}
      lang={target}
      dir={LOCALE_INFO[target].dir}
      aria-label={copy.suggestion}
    >
      <FontAwesomeIcon icon={faGlobe} className={styles.icon} />
      <p className={styles.text}>{copy.suggestion}</p>
      <div className={styles.actions}>
        <a
          href={href}
          hrefLang={target}
          className={styles.switch}
          onClick={() => saveLocale(target)}
        >
          {copy.suggestionAction}
        </a>
        <button type="button" className={styles.dismiss} onClick={stay}>
          {copy.suggestionDismiss}
        </button>
      </div>
      <button
        type="button"
        className={styles.close}
        onClick={dismiss}
        aria-label={copy.suggestionDismiss}
      >
        <FontAwesomeIcon icon={faXmark} />
      </button>
    </aside>
  );
}
