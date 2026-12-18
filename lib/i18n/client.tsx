"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  isLocale,
  type Locale,
} from "./config";
import type { CommonMessages } from "./messages";

/** A page's URL in each language it exists in. */
export type Alternates = Partial<Record<Locale, string>>;

type I18nValue = {
  locale: Locale;
  t: CommonMessages;
  /** Alternates the current page declared (tours and articles), if any. */
  pageAlternates: Alternates | null;
  setPageAlternates: (pathname: string, alternates: Alternates | null) => void;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: CommonMessages;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // Keyed by path, so a page's alternates never outlive a navigation away from it.
  const [declared, setDeclared] = useState<{ pathname: string; alternates: Alternates } | null>(null);

  const setPageAlternates = useCallback((path: string, alternates: Alternates | null) => {
    setDeclared((current) => {
      if (alternates) return { pathname: path, alternates };
      return current?.pathname === path ? null : current;
    });
  }, []);

  return (
    <I18nContext.Provider
      value={{
        locale,
        t: messages,
        pageAlternates: declared?.pathname === pathname ? declared.alternates : null,
        setPageAlternates,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}

/**
 * Rendered by pages that exist in only some languages (tours and articles
 * with partial translations), so the language switch knows where each
 * language's version is, or that there is none.
 */
export function PageAlternates({ alternates }: { alternates: Alternates }) {
  const { setPageAlternates } = useI18n();
  const pathname = usePathname();
  const serialized = JSON.stringify(alternates);

  useEffect(() => {
    setPageAlternates(pathname, JSON.parse(serialized));
    return () => setPageAlternates(pathname, null);
  }, [pathname, serialized, setPageAlternates]);

  return null;
}

/* ─── Saved language choice ─────────────────────────────────────────────── */

const ONE_YEAR = 60 * 60 * 24 * 365;

function writeCookie(locale: Locale) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${ONE_YEAR}; samesite=lax${secure}`;
}

function readCookie(): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

/** The language the visitor chose themselves, if they ever did. */
export function savedLocale(): Locale | null {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

/**
 * Remembers a language the visitor picked. localStorage is the record; the
 * cookie mirrors it so the server can open the homepage in that language
 * without first showing the wrong one.
 */
export function saveLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Private mode or storage disabled: the cookie alone still works.
  }
  writeCookie(locale);
}

/** Restores the cookie from localStorage if the browser cleared it. */
export function LocalePreferenceSync() {
  useEffect(() => {
    const saved = savedLocale();
    if (saved && readCookie() !== saved) writeCookie(saved);
  }, []);
  return null;
}
