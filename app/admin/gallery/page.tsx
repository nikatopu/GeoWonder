import prisma from "@/lib/prisma";
import { GalleryManager } from "../../../components/organisms/GalleryManager";
import Paragraph from "@/components/atoms/Paragraph";
import styles from "../articles/Articles.module.scss";

export const revalidate = 0;

export default async function AdminGalleryPage() {
  const images = await prisma.galleryImage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Gallery</h1>
      </div>
      <Paragraph>Upload new photos for the public gallery page.</Paragraph>
      <GalleryManager initialImages={images} />
    </div>
  );
}
