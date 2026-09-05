import prisma from "@/lib/prisma";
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
