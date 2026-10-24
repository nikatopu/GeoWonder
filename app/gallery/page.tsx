import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import prisma from "@/lib/prisma";
import { GalleryClientLayout } from "../../components/organisms/GalleryClientLayout";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./Gallery.module.scss";
import Title from "@/components/atoms/Title";
import Breadcrumb from "@/components/atoms/Breadcrumb";

export const metadata: Metadata = buildMetadata({
  title: "Photos of Georgia",
  description:
    "Photos from our private tours across Georgia — the Caucasus mountains, Tbilisi, Kakheti vineyards and the Black Sea coast. Plan your own trip on WhatsApp.",
  path: "/gallery",
});

const IMAGES_PER_PAGE = 12;

export default async function GalleryPage() {
  // Fetch only the initial set of images on the server.
  const initialImages = await prisma.galleryImage.findMany({
    take: IMAGES_PER_PAGE,
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className={styles.container}>
      <Breadcrumb
        items={[
          { name: "Home", url: "/" },
          { name: "Gallery", url: "/gallery" },
        ]}
      />
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>GeoWonder</span>
        <Title level={1}>Photos of Georgia</Title>
        <Paragraph>
          Moments from our private tours across Georgia — from the Caucasus mountains to the Black Sea coast.
        </Paragraph>
        <div className={styles.accentLine} />
      </div>

      {/* Pass the initial images to the client component, which will handle infinite scroll */}
      <GalleryClientLayout initialImages={initialImages} />
    </div>
  );
}
