import prisma from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import Title from "@/components/atoms/Title";
import styles from "./GallerySection.module.scss";

export default async function GallerySection() {
  const images = await prisma.galleryImage.findMany({
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  if (images.length === 0) return null;

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <div className={styles.accentLine} />
          <span className={styles.eyebrow}>The Gallery</span>
          <Title level={2}>Georgia in Frame</Title>
        </div>
        <Link href="/gallery" className={styles.softLink}>
          See the full gallery &#8594;
        </Link>
      </div>

      <div className={styles.grid}>
        {images.map((image, index) => (
          <div key={image.id} className={styles.tile} data-span={index === 0 ? "wide" : undefined}>
            <Image
              src={image.url}
              alt={image.altText}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{ objectFit: "cover" }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
