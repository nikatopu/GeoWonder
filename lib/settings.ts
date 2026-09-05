import { cache } from "react";
import prisma from "@/lib/prisma";
import type { Settings } from "@prisma/client";

/**
 * Contact details, read on the server so the phone number and email are part
 * of the initial HTML — crawlable by Google, and present before hydration so
 * the WhatsApp and call links are never briefly broken.
 */

/** Used only if the settings row is missing or the database is unreachable. */
export const FALLBACK_SETTINGS: Settings = {
  id: 1,
  updatedAt: new Date(0),
  contactEmail: "info@geowonder.tours",
  contactPhone: "+995 598 420 242",
  instagramUrl: "https://www.instagram.com/geowonder",
  facebookUrl: "https://www.facebook.com/geowonder",
  tiktokUrl: "https://www.tiktok.com/@geowonder",
};

/** `cache` dedupes this to a single query per render pass. */
export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const settings = await prisma.settings.findUnique({ where: { id: 1 } });
    return settings ?? FALLBACK_SETTINGS;
  } catch (error) {
    // A settings outage should degrade the contact details, not the whole site.
    console.error("Failed to load settings:", error);
    return FALLBACK_SETTINGS;
  }
});

/** Digits only — the shape wa.me and tel: links need. */
export function toDialableNumber(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

/** Pre-filled WhatsApp deep link for a given phone number and opening message. */
export function whatsappLink(phone: string, message: string): string {
  return `https://wa.me/${toDialableNumber(phone)}?text=${encodeURIComponent(
    message
  )}`;
}
