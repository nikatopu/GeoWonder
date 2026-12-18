import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { refreshSite } from "@/lib/revalidate";
import { tourHref } from "@/lib/tours";
import { localizePath } from "@/lib/i18n";
import { isTranslationLocale, tourTranslationInput } from "@/lib/translations.server";

type Context = { params: Promise<{ id: string; locale: string }> };

/** Creates or replaces a tour's translation. Saving it publishes it. */
export async function PUT(req: NextRequest, context: Context) {
  const { id, locale } = await context.params;
  if (!isTranslationLocale(locale)) {
    return NextResponse.json({ error: "Unknown language" }, { status: 400 });
  }

  try {
    const input = tourTranslationInput(await req.json());
    if ("error" in input) return NextResponse.json({ error: input.error }, { status: 400 });

    const tour = await prisma.tour.findUnique({ where: { id }, select: { id: true, slug: true } });
    if (!tour) return NextResponse.json({ error: "Tour not found" }, { status: 404 });

    const translation = await prisma.tourTranslation.upsert({
      where: { tourId_locale: { tourId: id, locale } },
      create: { tourId: id, locale, ...input.data },
      update: input.data,
    });

    refreshSite([localizePath("/tours", locale), tourHref(tour, locale)]);
    return NextResponse.json(translation);
  } catch (error) {
    console.error("PUT tour translation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

/** Unpublishes a translation: the tour goes back to English-only in that language. */
export async function DELETE(_req: NextRequest, context: Context) {
  const { id, locale } = await context.params;
  if (!isTranslationLocale(locale)) {
    return NextResponse.json({ error: "Unknown language" }, { status: 400 });
  }

  try {
    const deleted = await prisma.tourTranslation.deleteMany({ where: { tourId: id, locale } });
    const tour = await prisma.tour.findUnique({ where: { id }, select: { id: true, slug: true } });
    if (deleted.count > 0 && tour) {
      refreshSite([localizePath("/tours", locale), tourHref(tour, locale)]);
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("DELETE tour translation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
