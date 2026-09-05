"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useConsent } from "@/lib/ConsentContext";

const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-T535XJ9D4J";
const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/**
 * Google Analytics and Microsoft Clarity, both gated on analytics consent.
 *
 * Neither tag is injected at all until the visitor opts in, so no analytics
 * cookie or identifier exists beforehand. If consent is later withdrawn we
 * additionally flip each vendor's own runtime kill switch, because a script
 * already evaluated in this page view cannot be un-executed by unmounting.
 */
export default function Analytics() {
  const { analytics } = useConsent();

  useEffect(() => {
    if (analytics !== false) return;

    // GA's documented opt-out flag — respected by an already-loaded gtag.js.
    (window as unknown as Record<string, boolean>)[
      `ga-disable-${GA_MEASUREMENT_ID}`
    ] = true;

    window.clarity?.("consent", false);
  }, [analytics]);

  if (analytics !== true) return null;

  return (
    <>
      <Script
        id="ga-consent-defaults"
        strategy="afterInteractive"
        // Must run before gtag.js so the very first hit carries the signals.
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              'analytics_storage': 'granted',
              'ad_storage': 'denied',
              'ad_user_data': 'denied',
              'ad_personalization': 'denied'
            });
          `,
        }}
      />
      <Script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `,
        }}
      />

      {CLARITY_PROJECT_ID && (
        <Script
          id="microsoft-clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;
                t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
              window.clarity('consent', true);
            `,
          }}
        />
      )}
    </>
  );
}
