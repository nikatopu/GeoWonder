import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/** Shared 1200×630 social card used by the default, tour and article images. */

export const OG_SIZE = { width: 1200, height: 630 };
// JPEG, not PNG: a photo card as PNG weighs ~2 MB, and WhatsApp drops link
// previews for images much over 300 KB.
export const OG_CONTENT_TYPE = "image/jpeg";

const GREEN = "#24402b";
const GOLD = "#e8b542";
const CREAM = "#f8f4e9";

async function localImageDataUrl(file: string, mime: string): Promise<string> {
  const data = await readFile(path.join(process.cwd(), "public", file));
  return `data:${mime};base64,${data.toString("base64")}`;
}

type OgCardInput = {
  eyebrow: string;
  title: string;
  /** Absolute URL of a photo; falls back to the site's landscape photo. */
  imageUrl?: string;
};

export async function renderOgCard(input: OgCardInput): Promise<Response> {
  const png = Buffer.from(await (await renderPng(input)).arrayBuffer());
  const jpeg = await sharp(png).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": OG_CONTENT_TYPE },
  });
}

async function renderPng({ eyebrow, title, imageUrl }: OgCardInput) {
  const background =
    imageUrl ?? (await localImageDataUrl("background.jpg", "image/jpeg"));
  const logo = await localImageDataUrl("icon-192.png", "image/png");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: GREEN,
        }}
      >
        <img
          src={background}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", inset: 0, objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background:
              "linear-gradient(180deg, rgba(20,23,15,0.15) 0%, rgba(20,23,15,0.55) 45%, rgba(20,23,15,0.88) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            bottom: 56,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              display: "flex",
              color: GOLD,
              fontSize: 26,
              letterSpacing: 6,
              textTransform: "uppercase",
              marginBottom: 18,
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              display: "flex",
              color: CREAM,
              fontSize: title.length > 60 ? 54 : 66,
              fontWeight: 700,
              lineHeight: 1.1,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 30,
              color: CREAM,
              fontSize: 26,
            }}
          >
            <img src={logo} alt="" width={56} height={56} style={{ marginRight: 16 }} />
            GeoWonder · Private tours in Georgia · WhatsApp 24/7
          </div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}

/**
 * Only our own JPEG/PNG photos go into a card: Satori (behind ImageResponse)
 * cannot decode WebP, and a third-party image could vanish and break the render.
 */
export function ogSafePhoto(url: string | null | undefined): string | undefined {
  if (!url || /\.webp($|\?)/i.test(url)) return undefined;
  if (!url.startsWith("https://rbucnusnulj41l89.public.blob.vercel-storage.com/")) {
    return undefined;
  }
  return url;
}
