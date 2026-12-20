"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faChevronDown,
  faCircleInfo,
  faGlobe,
} from "@fortawesome/free-solid-svg-icons";
import {
  LOCALES,
  LOCALE_INFO,
  fmt,
  localizePath,
  publicPath,
  stripLocale,
  type Locale,
} from "@/lib/i18n";
import { saveLocale, useI18n } from "@/lib/i18n/client";
import styles from "./LanguageSwitcher.module.scss";

export type LanguageLink = {
  locale: Locale;
  href: string;
  /** False when this page has no version in that language. */
  available: boolean;
  current: boolean;
};

/** Where an untranslated tour or article sends you instead: its section. */
function sectionOf(path: string): string {
  if (path.startsWith("/articles/")) return "/articles";
  if (path.startsWith("/tours/")) return "/tours";
  return "/";
}

/**
 * The current page in every language. Static pages exist in all of them;
 * tours and articles declare their translations with <PageAlternates>, and a
 * missing one points at that language's listing instead.
 */
export function useLanguageLinks(): LanguageLink[] {
  const { locale, pageAlternates } = useI18n();
  const pathname = usePathname() ?? "/";

  return useMemo(() => {
    const base = publicPath(stripLocale(pathname));
    return LOCALES.map((target) => {
      const declared = pageAlternates?.[target];
      const available = pageAlternates ? Boolean(declared) : true;
      return {
        locale: target,
        href: declared ?? localizePath(available ? base : sectionOf(base), target),
        available,
        current: target === locale,
      };
    });
  }, [locale, pageAlternates, pathname]);
}

/** "Georgian" in the page's language ("грузинский" on a Russian page). */
function languageNameIn(locale: Locale, target: Locale): string {
  try {
    const name = new Intl.DisplayNames([LOCALE_INFO[locale].intl], { type: "language" }).of(target);
    if (name) return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  } catch {
    // Older browsers: fall through to the English name.
  }
  return LOCALE_INFO[target].englishName;
}

type LanguageSwitcherProps = {
  /** "header": globe button with a dropdown. "menu": a list for the mobile menu. */
  variant?: "header" | "menu";
  /** Called after a language is picked (the mobile menu closes itself). */
  onNavigate?: () => void;
};

/**
 * The language menu. Languages are listed by their own names, never flags:
 * flags stand for countries, and Arabic or Russian speakers do not belong to
 * one. Picking a language remembers it (localStorage, mirrored to a cookie)
 * and opens the same page in that language.
 */
export default function LanguageSwitcher({ variant = "header", onNavigate }: LanguageSwitcherProps) {
  const { locale, t, pageAlternates } = useI18n();
  const links = useLanguageLinks();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const items = Array.from(
        rootRef.current?.querySelectorAll<HTMLAnchorElement>("[data-language-item]") ?? []
      );
      if (items.length === 0) return;
      event.preventDefault();
      const index = items.indexOf(document.activeElement as HTMLAnchorElement);
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(index + step + items.length) % items.length].focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    // Start keyboard users on the language they are in.
    rootRef.current?.querySelector<HTMLAnchorElement>('[aria-current="true"]')?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const choose = (event: React.MouseEvent<HTMLAnchorElement>, link: LanguageLink) => {
    saveLocale(link.locale);
    // Same page in another language: keep its query (e.g. /contact?tour=…).
    if (link.available && !pageAlternates && window.location.search) {
      event.preventDefault();
      window.location.assign(link.href + window.location.search);
    }
    setOpen(false);
    onNavigate?.();
  };

  const item = (link: LanguageLink) => {
    const info = LOCALE_INFO[link.locale];
    return (
      <a
        key={link.locale}
        href={link.href}
        hrefLang={link.locale}
        data-language-item
        aria-current={link.current ? "true" : undefined}
        className={`${styles.item} ${link.current ? styles.current : ""} ${
          link.available ? "" : styles.unavailable
        }`}
        onClick={(event) => choose(event, link)}
      >
        <span className={styles.names}>
          <span className={styles.native} lang={link.locale} dir={info.dir}>
            {info.nativeName}
          </span>
          {link.locale !== locale && (
            <span className={styles.translated}>{languageNameIn(locale, link.locale)}</span>
          )}
        </span>
        {link.current ? (
          <FontAwesomeIcon icon={faCheck} className={styles.check} />
        ) : (
          !link.available && <span className={styles.missing}>{t.language.notTranslated}</span>
        )}
      </a>
    );
  };

  if (variant === "menu") {
    return (
      <div className={styles.menu} role="group" aria-label={t.language.menuTitle}>
        <span className={styles.menuTitle}>
          <FontAwesomeIcon icon={faGlobe} /> {t.language.menuTitle}
        </span>
        <div className={styles.menuItems}>{links.map(item)}</div>
        <p className={styles.menuNote}>{t.language.tourLanguagesNote}</p>
      </div>
    );
  }

  return (
    <div className={styles.switcher} ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={fmt(t.language.buttonLabel, { language: LOCALE_INFO[locale].nativeName })}
        onClick={() => setOpen((value) => !value)}
      >
        <FontAwesomeIcon icon={faGlobe} className={styles.globe} />
        <span className={styles.code}>{locale}</span>
        <FontAwesomeIcon icon={faChevronDown} className={styles.chevron} />
      </button>

      {open && (
        <div className={styles.panel} id={panelId}>
          <p className={styles.panelTitle}>{t.language.menuTitle}</p>
          <div className={styles.list}>{links.map(item)}</div>
          <p className={styles.note}>
            <FontAwesomeIcon icon={faCircleInfo} className={styles.noteIcon} />
            <span>{t.language.tourLanguagesNote}</span>
          </p>
        </div>
      )}
    </div>
  );
}
