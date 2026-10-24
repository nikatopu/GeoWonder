// app/api/upload/route.ts
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import slugify from "slugify";

export async function POST(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get("filename");

  if (!filename) {
    return NextResponse.json(
      { message: "No filename provided." },
      { status: 400 }
    );
  }
  if (!request.body) {
    return NextResponse.json(
      { message: "No file body found." },
      { status: 400 }
    );
  }

  const bodyAsBlob = await request.blob();

  // Image URLs are a (small) ranking signal and show in image search:
  // "Kazbegi Gergeti.JPG" becomes "kazbegi-gergeti.jpg".
  const dot = filename.lastIndexOf(".");
  const base = dot > 0 ? filename.slice(0, dot) : filename;
  const extension = dot > 0 ? filename.slice(dot).toLowerCase() : "";
  const cleanName = `${slugify(base, { lower: true, strict: true }) || "image"}${extension}`;

  const blob = await put(cleanName, bodyAsBlob, {
    access: "public",
    addRandomSuffix: true,
  });

  return NextResponse.json(blob);
}
