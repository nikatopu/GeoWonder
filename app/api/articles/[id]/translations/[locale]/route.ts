import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { refreshSite } from "@/lib/revalidate";
import { localizePath } from "@/lib/i18n";
import { articleTranslationInput, isTranslationLocale } from "@/lib/translations.server";

type Context = { params: Promise<{ id: string; locale: string }> };

/** Creates or replaces an article's translation. Saving it publishes it. */
export async function PUT(req: NextRequest, context: Context) {
  const { id, locale } = await context.params;
  if (!isTranslationLocale(locale)) {
    return NextResponse.json({ error: "Unknown language" }, { status: 400 });
  }

  try {
    const input = articleTranslationInput(await req.json());
    if ("error" in input) return NextResponse.json({ error: input.error }, { status: 400 });

    const article = await prisma.article.findUnique({ where: { id }, select: { slug: true } });
    if (!article) return NextResponse.json({ error: "Article not found" }, { status: 404 });

    const translation = await prisma.articleTranslation.upsert({
      where: { articleId_locale: { articleId: id, locale } },
      create: { articleId: id, locale, ...input.data },
      update: input.data,
    });

    refreshSite([
      localizePath("/articles", locale),
      localizePath(`/articles/${article.slug}`, locale),
    ]);
    return NextResponse.json(translation);
  } catch (error) {
    console.error("PUT translation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

/** Unpublishes a translation: the article goes back to English-only in that language. */
export async function DELETE(_req: NextRequest, context: Context) {
  const { id, locale } = await context.params;
  if (!isTranslationLocale(locale)) {
    return NextResponse.json({ error: "Unknown language" }, { status: 400 });
  }

  try {
    const deleted = await prisma.articleTranslation.deleteMany({
      where: { articleId: id, locale },
    });
    const article = await prisma.article.findUnique({ where: { id }, select: { slug: true } });
    if (deleted.count > 0 && article) {
      refreshSite([
        localizePath("/articles", locale),
        localizePath(`/articles/${article.slug}`, locale),
      ]);
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("DELETE translation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
