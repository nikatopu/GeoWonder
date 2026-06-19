import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { GalleryClientLayout } from "../../components/organisms/GalleryClientLayout";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "./Gallery.module.scss";
import Title from "@/components/atoms/Title";
import Breadcrumb from "@/components/atoms/Breadcrumb";

export const metadata: Metadata = {
  title: "Photo Gallery",
  description:
    "View stunning photos of Georgian landscapes, from the Caucasus Mountains to the Black Sea coast.",
  alternates: {
    canonical: "https://www.geowonder.tours/gallery",
  },
};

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
      <Breadcrumb items={[{ name: "Home", url: "/" }, { name: "Gallery" }]} />
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>GeoWonder</span>
        <Title level={1}>Our Gallery</Title>
        <Paragraph>
          A collection of beautiful moments captured in Georgia.
        </Paragraph>
        <div className={styles.accentLine} />
      </div>

      {/* Pass the initial images to the client component, which will handle infinite scroll */}
      <GalleryClientLayout initialImages={initialImages} />
    </div>
  );
}
