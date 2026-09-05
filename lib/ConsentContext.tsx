"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

/**
 * Cookie consent.
 *
 * Nothing beyond the visitor's own decision is ever persisted before they
 * choose: analytics scripts are not injected, and no analytics cookie is
 * written, until `analytics` is explicitly true. Storing the decision itself
 * is the one exception — it is strictly necessary storage under GDPR/ePrivacy,
 * and without it we would have to re-prompt on every page load.
 */

export const CONSENT_STORAGE_KEY = "geowonder-cookie-consent";

/** Bump when the categories change — invalidates prior decisions and re-prompts. */
export const CONSENT_VERSION = 1;

type StoredConsent = {
  version: number;
  analytics: boolean;
  decidedAt: string;
};

type ConsentContextValue = {
  /** `null` while undecided (also during SSR and first paint). */
  analytics: boolean | null;
  hasDecided: boolean;
  isBannerOpen: boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  /** Re-opens the banner so a visitor can change their mind. */
  reopenBanner: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

function readStoredConsent(): StoredConsent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.version !== CONSENT_VERSION) return null;
    if (typeof parsed.analytics !== "boolean") return null;

    return parsed as StoredConsent;
  } catch {
    // Private browsing, disabled storage, or corrupt JSON — treat as undecided.
    return null;
  }
}

function writeStoredConsent(analytics: boolean) {
  try {
    const payload: StoredConsent = {
      version: CONSENT_VERSION,
      analytics,
      decidedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage unavailable — the choice still applies for this page view.
  }
}

/**
 * Best-effort removal of cookies dropped by Google Analytics and Clarity, for
 * when a visitor withdraws consent after having granted it. Third-party
 * cookies set on clarity.ms cannot be reached from here; reloading stops any
 * further collection.
 */
function clearAnalyticsCookies() {
  if (typeof document === "undefined") return;

  const trackingPrefixes = ["_ga", "_gid", "_gat", "_clck", "_clsk", "CLID"];
  const hostname = window.location.hostname;
  // Cookies may be scoped to the exact host or to any parent domain.
  const domains = [
    undefined,
    hostname,
    `.${hostname}`,
    `.${hostname.split(".").slice(-2).join(".")}`,
  ];

  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();
    if (!name) continue;
    if (!trackingPrefixes.some((prefix) => name.startsWith(prefix))) continue;

    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${
        domain ? `; domain=${domain}` : ""
      }`;
    }
  }
}

export const ConsentProvider = ({ children }: { children: ReactNode }) => {
  const [analytics, setAnalytics] = useState<boolean | null>(null);
  const [hasDecided, setHasDecided] = useState(false);
  const [isBannerOpen, setIsBannerOpen] = useState(false);

  useEffect(() => {
    const stored = readStoredConsent();

    if (stored) {
      setAnalytics(stored.analytics);
      setHasDecided(true);
      return;
    }

    setIsBannerOpen(true);
  }, []);

  const acceptAll = useCallback(() => {
    writeStoredConsent(true);
    setAnalytics(true);
    setHasDecided(true);
    setIsBannerOpen(false);
  }, []);

  const rejectAll = useCallback(() => {
    writeStoredConsent(false);
    clearAnalyticsCookies();
    setAnalytics(false);
    setHasDecided(true);
    setIsBannerOpen(false);
  }, []);

  const reopenBanner = useCallback(() => setIsBannerOpen(true), []);

  return (
    <ConsentContext.Provider
      value={{
        analytics,
        hasDecided,
        isBannerOpen,
        acceptAll,
        rejectAll,
        reopenBanner,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
};

export const useConsent = (): ConsentContextValue => {
  const context = useContext(ConsentContext);
  if (context === null) {
    throw new Error("useConsent must be used within a ConsentProvider");
  }
  return context;
};
