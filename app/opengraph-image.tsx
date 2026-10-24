import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";

export const alt = "GeoWonder — private tours and local guides in Georgia";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: "GeoWonder · Georgia",
    title: "Private tours & local guides in Georgia",
  });
}
