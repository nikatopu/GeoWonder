"use client";

import { useEffect } from "react";

type LeadKind = "whatsapp" | "phone" | "email";

function leadKind(href: string): LeadKind | null {
  if (href.startsWith("https://wa.me/")) return "whatsapp";
  if (href.startsWith("tel:")) return "phone";
  if (href.startsWith("mailto:")) return "email";
  return null;
}

/**
 * Reports every WhatsApp, call and email tap to Google Analytics (and
 * Clarity) as a lead. One delegated listener covers server and client
 * components alike, so new buttons are tracked just by being links.
 *
 * Tag a link with `data-track="<placement>"` to say where it sits, and with
 * `data-track-tour="<tour title>"` when it belongs to a tour.
 *
 * Nothing is sent without analytics consent: `gtag` and `clarity` only exist
 * once the visitor has accepted.
 */
export default function LeadTracker() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!link) return;

      const kind = leadKind(link.getAttribute("href") ?? "");
      if (!kind) return;

      const params = {
        lead_type: kind,
        placement: link.getAttribute("data-track") ?? "unlabelled",
        tour: link.getAttribute("data-track-tour") ?? undefined,
        page_path: window.location.pathname,
      };

      window.gtag?.("event", `${kind}_click`, params);
      window.gtag?.("event", "generate_lead", params);
      window.clarity?.("event", `${kind}_click`);
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () =>
      document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  return null;
}
