import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import slugify from "slugify";
import { refreshSite } from "@/lib/revalidate";
import { articleSeoFields } from "@/lib/articles.server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, content, ctaEnabled, ctaText } = body;
    if (!title || !content) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    let slug = slugify(title, { lower: true, strict: true });
    const existing = await prisma.article.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const article = await prisma.article.create({
      data: {
        title,
        content,
        slug,
        ctaEnabled: ctaEnabled ?? true,
        ctaText: ctaText?.trim() || null,
        ...articleSeoFields(body),
      },
    });

    refreshSite(["/articles", `/articles/${article.slug}`]);
    return NextResponse.json(article, { status: 201 });
  } catch (error) {
    console.error("POST Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
