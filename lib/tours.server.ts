import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { parseFaqs } from "@/lib/faqs";
import { toTourSlug } from "@/lib/tours";

/**
 * Slugifies a title and, if that slug is already taken by a different tour,
 * appends a counter. `excludeId` lets a tour keep its own slug while editing.
 */
export async function ensureUniqueTourSlug(
  title: string,
  excludeId?: string
): Promise<string> {
  const base = toTourSlug(title) || "tour";
  let candidate = base;
  let suffix = 2;

  // Tour counts here are small, so a straightforward probe loop is plenty.
  for (;;) {
    const clash = await prisma.tour.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });

    if (!clash || clash.id === excludeId) return candidate;

    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

const optionalText = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;

/**
 * The optional SEO fields from an admin form submission, sanitised. Only keys
 * the form actually sent are returned, so older clients cannot wipe them.
 */
export function seoFields(data: Record<string, unknown>) {
  const fields: {
    metaTitle?: string | null;
    metaDescription?: string | null;
    region?: string | null;
    faqs?: Prisma.InputJsonValue | typeof Prisma.DbNull;
  } = {};

  if ("metaTitle" in data) fields.metaTitle = optionalText(data.metaTitle);
  if ("metaDescription" in data) {
    fields.metaDescription = optionalText(data.metaDescription);
  }
  if ("region" in data) fields.region = optionalText(data.region);
  if ("faqs" in data) {
    const faqs = parseFaqs(data.faqs);
    fields.faqs = faqs ?? Prisma.DbNull;
  }
  return fields;
}
