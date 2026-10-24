import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { refreshSite } from "@/lib/revalidate";
import { articleSeoFields } from "@/lib/articles.server";

export async function PUT(req: NextRequest) {
  const url = new URL(req.url);
  const id = url.pathname.split("/").pop();

  if (!id) {
    return NextResponse.json({ error: "Missing ID" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { title, content, ctaEnabled, ctaText } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const updatedArticle = await prisma.article.update({
      where: { id },
      data: {
        title,
        content,
        ctaEnabled: ctaEnabled ?? true,
        ctaText: ctaText?.trim() || null,
        ...articleSeoFields(body),
      },
    });

    refreshSite(["/articles", `/articles/${updatedArticle.slug}`]);
    return NextResponse.json(updatedArticle);
  } catch (error) {
    console.error("PUT Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const url = new URL(req.url);
  const id = url.pathname.split("/").pop();

  if (!id) {
    return NextResponse.json({ error: "Missing ID" }, { status: 400 });
  }

  try {
    const deleted = await prisma.article.delete({ where: { id } });
    refreshSite(["/articles", `/articles/${deleted.slug}`]);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("DELETE Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
