import { Prisma } from "@prisma/client";
import { parseFaqs } from "@/lib/faqs";
import { TRANSLATION_LOCALES, type Locale } from "@/lib/i18n";

/**
 * Input checks for the admin's translation endpoints. Translations are made
 * by hand in the admin (articles) or loaded from content files and then
 * edited there (tours); either way only these four languages are accepted.
 */

export function isTranslationLocale(value: unknown): value is Exclude<Locale, "en"> {
  return (TRANSLATION_LOCALES as readonly unknown[]).includes(value);
}

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const optionalText = (value: unknown): string | null => text(value) || null;

type Result<T> = { data: T } | { error: string };

export function articleTranslationInput(body: Record<string, unknown>): Result<{
  title: string;
  content: string;
  ctaText: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  featureImageAlt: string | null;
}> {
  const title = text(body.title);
  const content = typeof body.content === "string" ? body.content : "";
  if (title.length < 3) return { error: "The title needs at least 3 characters." };
  if (content.replace(/<[^>]*>/g, "").trim().length < 20) {
    return { error: "The content needs at least 20 characters of text." };
  }
  return {
    data: {
      title,
      content,
      ctaText: optionalText(body.ctaText),
      metaTitle: optionalText(body.metaTitle),
      metaDescription: optionalText(body.metaDescription),
      featureImageAlt: optionalText(body.featureImageAlt),
    },
  };
}

/** { "<image url>": { title, description } }, keeping only captions with some text. */
function galleryCaptions(value: unknown): Prisma.InputJsonValue | typeof Prisma.DbNull {
  if (!value || typeof value !== "object" || Array.isArray(value)) return Prisma.DbNull;
  const entries = Object.entries(value as Record<string, unknown>)
    .map(([url, caption]) => {
      const c = (caption ?? {}) as Record<string, unknown>;
      return [url, { title: text(c.title), description: text(c.description) }] as const;
    })
    .filter(([url, c]) => url.startsWith("http") && (c.title || c.description));
  return entries.length ? Object.fromEntries(entries) : Prisma.DbNull;
}

export function tourTranslationInput(body: Record<string, unknown>): Result<{
  title: string;
  shortDescription: string;
  longDescription: string;
  metaTitle: string | null;
  metaDescription: string | null;
  faqs: Prisma.InputJsonValue | typeof Prisma.DbNull;
  galleryCaptions: Prisma.InputJsonValue | typeof Prisma.DbNull;
}> {
  const title = text(body.title);
  const shortDescription = text(body.shortDescription);
  const longDescription = text(body.longDescription);
  if (title.length < 3) return { error: "The title needs at least 3 characters." };
  if (shortDescription.length < 10) return { error: "The short description is required." };
  if (longDescription.length < 50) return { error: "The detailed description is required." };
  return {
    data: {
      title,
      shortDescription,
      longDescription,
      metaTitle: optionalText(body.metaTitle),
      metaDescription: optionalText(body.metaDescription),
      faqs: parseFaqs(body.faqs) ?? Prisma.DbNull,
      galleryCaptions: galleryCaptions(body.galleryCaptions),
    },
  };
}
